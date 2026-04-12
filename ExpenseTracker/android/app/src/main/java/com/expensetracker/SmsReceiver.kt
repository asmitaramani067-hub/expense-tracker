package com.expensetracker

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Telephony

class SmsReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Telephony.Sms.Intents.SMS_RECEIVED_ACTION) return
        val messages = Telephony.Sms.Intents.getMessagesFromIntent(intent)
        val body = messages.joinToString("") { it.messageBody }

        // Only forward debit-related SMS
        val debitKeywords = listOf("debited", "debit", "spent", "paid", "payment", "withdrawn", "purchase")
        if (debitKeywords.none { body.lowercase().contains(it) }) return

        SmsModule.instance?.sendEvent(body)
    }
}
