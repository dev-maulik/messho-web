package com.meesho.winterapp

import android.content.Context
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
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
        private const val PRODUCTS_API = "https://meeshoapp01.netlify.app/api/products"
        private const val PREF_FILE = "meesho_deal_notif_prefs"
        private const val PREF_RECENT_IDS = "recent_product_ids"
        private const val INTERVAL_MINUTES = 90L // Every 1.5 hours (between 1-2 hours)

        fun schedule(context: Context) {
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
                .setInitialDelay(60L, TimeUnit.MINUTES)
                .build()

            WorkManager.getInstance(context.applicationContext).enqueueUniquePeriodicWork(
                WORK_NAME,
                ExistingPeriodicWorkPolicy.KEEP,
                workRequest
            )
        }

        fun enqueueOneTime(context: Context, delaySeconds: Long = 5L) {
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build()

            val request = OneTimeWorkRequestBuilder<DealNotificationWorker>()
                .setConstraints(constraints)
                .setInitialDelay(delaySeconds, TimeUnit.SECONDS)
                .build()

            WorkManager.getInstance(context.applicationContext).enqueue(request)
        }
    }

    override fun doWork(): Result {
        if (!NotificationHelper.hasNotificationPermission(applicationContext)) {
            return Result.success()
        }

        val itemsJson = fetchProductsJson() ?: return Result.retry()
        if (itemsJson.length() == 0) return Result.success()

        val prefs = applicationContext.getSharedPreferences(PREF_FILE, Context.MODE_PRIVATE)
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
            else -> return Result.success()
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
            context = applicationContext,
            title = title,
            body = body,
            openPath = "/product/$chosenId",
            imageUrl = imageUrl
        )

        recentList.add(0, chosenId)
        val trimmed = recentList.distinct().take(12).joinToString(",")
        prefs.edit().putString(PREF_RECENT_IDS, trimmed).apply()

        return Result.success()
    }

    private fun fetchProductsJson(): JSONArray? {
        var conn: HttpURLConnection? = null
        return try {
            conn = (URL(PRODUCTS_API).openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 8000
                readTimeout = 8000
                setRequestProperty("Accept", "application/json")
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
