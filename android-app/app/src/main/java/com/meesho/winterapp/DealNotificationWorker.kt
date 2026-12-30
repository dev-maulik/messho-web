package com.meesho.winterapp

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.SystemClock
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.TimeUnit
import kotlin.random.Random

class DealNotificationWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : Worker(appContext, workerParams) {

    companion object {
        private const val WORK_NAME = "periodic_deal_notifications"
        private const val IMMEDIATE_WORK_NAME = "immediate_deal_notification"
        private const val PRODUCTS_API = "https://meeshoapp01.netlify.app/api/products"
        private const val PREF_FILE = "meesho_deal_notif_prefs"
        private const val PREF_RECENT_IDS = "recent_product_ids"
        private const val PREF_LAST_SENT_AT = "last_notif_sent_at"
        private const val INTERVAL_MINUTES = 90L // Every 1.5 hours (between 1-2 hours)
        private const val MIN_GAP_MINUTES = 75L
        private const val ALARM_REQ_CODE = 9042

        fun schedule(context: Context) {
            val appContext = context.applicationContext
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build()

            val workRequest = PeriodicWorkRequestBuilder<DealNotificationWorker>(
                INTERVAL_MINUTES,
                TimeUnit.MINUTES,
                15L,
                TimeUnit.MINUTES
            )
                .setConstraints(constraints)
                .setInitialDelay(INTERVAL_MINUTES, TimeUnit.MINUTES)
                .build()

            WorkManager.getInstance(appContext).enqueueUniquePeriodicWork(
                WORK_NAME,
                ExistingPeriodicWorkPolicy.UPDATE,
                workRequest
            )

            scheduleAlarm(appContext, delayMinutes = INTERVAL_MINUTES)
        }

        fun scheduleAndTriggerIfDue(context: Context, delaySeconds: Long = 8L) {
            val appContext = context.applicationContext
            schedule(appContext)

            if (!NotificationHelper.hasNotificationPermission(appContext)) return

            val prefs = appContext.getSharedPreferences(PREF_FILE, Context.MODE_PRIVATE)
            val lastSentAt = prefs.getLong(PREF_LAST_SENT_AT, 0L)
            val elapsedMs = System.currentTimeMillis() - lastSentAt
            if (lastSentAt == 0L || elapsedMs >= TimeUnit.MINUTES.toMillis(INTERVAL_MINUTES)) {
                enqueueOneTime(appContext, delaySeconds)
            }
        }

        fun enqueueOneTime(context: Context, delaySeconds: Long = 8L) {
            val appContext = context.applicationContext
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build()

            val request = OneTimeWorkRequestBuilder<DealNotificationWorker>()
                .setConstraints(constraints)
                .setInitialDelay(delaySeconds, TimeUnit.SECONDS)
                .build()

            WorkManager.getInstance(appContext).enqueueUniqueWork(
                IMMEDIATE_WORK_NAME,
                ExistingWorkPolicy.REPLACE,
                request
            )
        }

        fun scheduleAlarm(context: Context, delayMinutes: Long = INTERVAL_MINUTES) {
            val appContext = context.applicationContext
            val alarmManager = appContext.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
            val intent = Intent(appContext, DealAlarmReceiver::class.java)
            val pendingIntent = PendingIntent.getBroadcast(
                appContext,
                ALARM_REQ_CODE,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            val triggerAt = SystemClock.elapsedRealtime() + TimeUnit.MINUTES.toMillis(delayMinutes)
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    alarmManager.setAndAllowWhileIdle(
                        AlarmManager.ELAPSED_REALTIME_WAKEUP,
                        triggerAt,
                        pendingIntent
                    )
                } else {
                    alarmManager.set(
                        AlarmManager.ELAPSED_REALTIME_WAKEUP,
                        triggerAt,
                        pendingIntent
                    )
                }
            } catch (_: SecurityException) {
            }
        }

        fun postDealIfDue(context: Context, minGapMinutes: Long = MIN_GAP_MINUTES): Boolean {
            val appContext = context.applicationContext
            if (!NotificationHelper.hasNotificationPermission(appContext)) {
                return true
            }

            val prefs = appContext.getSharedPreferences(PREF_FILE, Context.MODE_PRIVATE)
            val lastSentAt = prefs.getLong(PREF_LAST_SENT_AT, 0L)
            if (lastSentAt > 0L && (System.currentTimeMillis() - lastSentAt) < TimeUnit.MINUTES.toMillis(minGapMinutes)) {
                return true
            }

            val itemsJson = fetchProductsJson() ?: return false
            if (itemsJson.length() == 0) return true

            val recentRaw = prefs.getString(PREF_RECENT_IDS, "").orEmpty()
            val recentList = recentRaw.split(",").filter { it.isNotBlank() }.toMutableList()

            val eligible = mutableListOf<JSONObject>()
            val fallback = mutableListOf<JSONObject>()

            for (i in 0 until itemsJson.length()) {
                val obj = itemsJson.optJSONObject(i) ?: continue
                val id = obj.optString("id", "").trim()
                val name = obj.optString("name", "").trim()
                val inStock = obj.optBoolean("inStock", true)
                val imgs = obj.optJSONArray("images")
                val firstImg = if (imgs != null && imgs.length() > 0) imgs.optString(0, "").trim() else ""

                if (id.isEmpty() || name.isEmpty() || !inStock || firstImg.isEmpty()) continue

                fallback.add(obj)
                if (!recentList.contains(id)) {
                    val discount = obj.optInt("discount", 0)
                    val isBest = obj.optBoolean("isBestSeller", false)
                    if (discount >= 60 || isBest) {
                        eligible.add(obj)
                    }
                }
            }

            val pool = when {
                eligible.isNotEmpty() -> eligible
                fallback.isNotEmpty() -> fallback
                else -> return true
            }

            val chosen = pool[Random.nextInt(pool.size)]
            val chosenId = chosen.optString("id")
            val title = chosen.optString("name")
            val price = chosen.optInt("price", 299)
            val mrp = chosen.optInt("mrp", 999)
            val discount = chosen.optInt("discount", 75)
            val imgs = chosen.optJSONArray("images")
            val imageUrl = if (imgs != null && imgs.length() > 0) imgs.optString(0, "") else ""

            val body = "Now \u20B9$price \u2022 ${discount}% OFF \uD83D\uDD25 \u2022 \u20B9$mrp"
            NotificationHelper.postNotificationSync(
                context = appContext,
                title = title,
                body = body,
                openPath = "/product/$chosenId",
                imageUrl = imageUrl
            )

            recentList.add(0, chosenId)
            val trimmed = recentList.distinct().take(12).joinToString(",")
            prefs.edit()
                .putString(PREF_RECENT_IDS, trimmed)
                .putLong(PREF_LAST_SENT_AT, System.currentTimeMillis())
                .apply()

            return true
        }

        private fun fetchProductsJson(): JSONArray? {
            var conn: HttpURLConnection? = null
            return try {
                conn = (URL(PRODUCTS_API).openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    connectTimeout = 10000
                    readTimeout = 10000
                    instanceFollowRedirects = true
                    setRequestProperty("Accept", "application/json")
                    setRequestProperty("User-Agent", "MegaDealsAndroid/1.0")
                }
                if (conn.responseCode !in 200..299) return null
                val text = conn.inputStream.bufferedReader().use { it.readText() }
                val root = JSONObject(text)
                if (root.optBoolean("success", false)) root.optJSONArray("products") else null
            } catch (_: Exception) {
                null
            } finally {
                conn?.disconnect()
            }
        }
    }

    override fun doWork(): Result {
        val ok = postDealIfDue(applicationContext, minGapMinutes = MIN_GAP_MINUTES)
        return if (ok) Result.success() else Result.retry()
    }
}
