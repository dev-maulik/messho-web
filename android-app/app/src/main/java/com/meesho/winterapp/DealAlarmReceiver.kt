package com.meesho.winterapp

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import java.util.concurrent.Executors

class DealAlarmReceiver : BroadcastReceiver() {

    companion object {
        private val executor = Executors.newSingleThreadExecutor()
    }

    override fun onReceive(context: Context, intent: Intent?) {
        val pendingResult = goAsync()
        val appContext = context.applicationContext
        executor.execute {
            try {
                DealNotificationWorker.postDealIfDue(appContext, minGapMinutes = 75L)
                DealNotificationWorker.scheduleAlarm(appContext, delayMinutes = 90L)
            } finally {
                pendingResult.finish()
            }
        }
    }
}
