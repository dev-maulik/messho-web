package com.meesho.winterapp

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import java.io.ByteArrayOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

object NotificationHelper {

    const val CHANNEL_ID = "deals_offers"
    private const val CHANNEL_NAME = "Deals & Offers"
    private const val CHANNEL_DESC = "Latest deals, order updates, and exclusive offers"
    private const val SITE_BASE = "https://meeshoapp01.netlify.app"

    private val imageExecutor = Executors.newSingleThreadExecutor()

    fun ensureChannel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                ?: return
            if (manager.getNotificationChannel(CHANNEL_ID) == null) {
                val channel = NotificationChannel(
                    CHANNEL_ID,
                    CHANNEL_NAME,
                    NotificationManager.IMPORTANCE_HIGH
                ).apply {
                    description = CHANNEL_DESC
                    enableVibration(true)
                }
                manager.createNotificationChannel(channel)
            }
        }
    }

    fun hasNotificationPermission(context: Context): Boolean {
        val enabledInSettings = try {
            NotificationManagerCompat.from(context).areNotificationsEnabled()
        } catch (_: Exception) {
            true
        }
        if (!enabledInSettings) return false
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return true
        return ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.POST_NOTIFICATIONS
        ) == PackageManager.PERMISSION_GRANTED
    }

    fun showNotification(
        context: Context,
        title: String,
        body: String,
        openPath: String? = null,
        imageUrl: String? = null
    ) {
        if (!hasNotificationPermission(context)) return
        ensureChannel(context)

        val appContext = context.applicationContext
        imageExecutor.execute {
            postNotificationSync(
                context = appContext,
                title = title,
                body = body,
                openPath = openPath,
                imageUrl = imageUrl
            )
        }
    }

    /**
     * Synchronous BigPicture notification helper for background workers & alarm receivers.
     */
    fun postNotificationSync(
        context: Context,
        title: String,
        body: String,
        openPath: String? = null,
        imageUrl: String? = null
    ) {
        if (!hasNotificationPermission(context)) return
        ensureChannel(context)

        val appContext = context.applicationContext
        val bitmap = fetchBitmapOrNull(imageUrl)
        val notificationId = ((System.currentTimeMillis() and 0x7FFFFFFF).toInt()).coerceAtLeast(100)

        val intent = Intent(appContext, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            if (!openPath.isNullOrBlank()) {
                putExtra("open_path", openPath.trim())
            }
        }

        val pendingIntent = PendingIntent.getActivity(
            appContext,
            notificationId,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val builder = NotificationCompat.Builder(appContext, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_notif_deals)
            .setContentTitle(title.ifBlank { appContext.getString(R.string.app_name) })
            .setContentText(body)
            .setAutoCancel(true)
            .setDefaults(NotificationCompat.DEFAULT_ALL)
            .setCategory(NotificationCompat.CATEGORY_PROMO)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(pendingIntent)

        if (bitmap != null) {
            builder.setLargeIcon(bitmap)
            builder.setStyle(
                NotificationCompat.BigPictureStyle()
                    .bigPicture(bitmap)
                    .bigLargeIcon(null as Bitmap?)
                    .setSummaryText(body)
            )
        } else {
            builder.setStyle(NotificationCompat.BigTextStyle().bigText(body))
        }

        try {
            NotificationManagerCompat.from(appContext).notify(notificationId, builder.build())
        } catch (_: SecurityException) {
        } catch (_: Exception) {
            // Fallback without BigPicture bitmap if OEM rejects large RemoteViews payload
            try {
                val fallback = NotificationCompat.Builder(appContext, CHANNEL_ID)
                    .setSmallIcon(R.drawable.ic_notif_deals)
                    .setContentTitle(title.ifBlank { appContext.getString(R.string.app_name) })
                    .setContentText(body)
                    .setStyle(NotificationCompat.BigTextStyle().bigText(body))
                    .setAutoCancel(true)
                    .setPriority(NotificationCompat.PRIORITY_HIGH)
                    .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                    .setContentIntent(pendingIntent)
                    .build()
                NotificationManagerCompat.from(appContext).notify(notificationId, fallback)
            } catch (_: Exception) {
            }
        }
    }

    private fun fetchBitmapOrNull(imageUrl: String?): Bitmap? {
        val raw = imageUrl?.trim().orEmpty()
        if (raw.isEmpty()) return null
        val resolved = if (raw.startsWith("/")) "$SITE_BASE$raw" else raw
        var conn: HttpURLConnection? = null
        return try {
            conn = (URL(resolved).openConnection() as HttpURLConnection).apply {
                connectTimeout = 8000
                readTimeout = 8000
                instanceFollowRedirects = true
                doInput = true
                setRequestProperty("User-Agent", "MegaDealsAndroid/1.0")
            }
            conn.connect()
            if (conn.responseCode !in 200..299) return null

            val buffer = ByteArrayOutputStream()
            conn.inputStream.use { input ->
                val chunk = ByteArray(8192)
                var read: Int
                while (input.read(chunk).also { read = it } != -1) {
                    buffer.write(chunk, 0, read)
                    if (buffer.size() > 2 * 1024 * 1024) break
                }
            }
            val bytes = buffer.toByteArray()
            if (bytes.isEmpty()) return null

            val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            BitmapFactory.decodeByteArray(bytes, 0, bytes.size, bounds)
            val maxDim = maxOf(bounds.outWidth, bounds.outHeight)
            var sampleSize = 1
            while (maxDim > 0 && (maxDim / sampleSize) > 900) {
                sampleSize *= 2
            }

            val opts = BitmapFactory.Options().apply { inSampleSize = sampleSize }
            BitmapFactory.decodeByteArray(bytes, 0, bytes.size, opts)
        } catch (_: Exception) {
            null
        } finally {
            conn?.disconnect()
        }
    }
}
