/**
 * Local push notification helpers
 * Uses react-native-push-notification (no Firebase / no backend needed)
 *
 * Flow:
 *  1. initNotifications()  — called once on app start, sets up the channel
 *  2. scheduleReminderIfNeeded(expenses) — called after expenses load;
 *     cancels any old reminder and schedules a new one for 8 PM tonight
 *     ONLY if the user has zero expenses today
 */

import PushNotification from 'react-native-push-notification';
import { Platform } from 'react-native';

const CHANNEL_ID   = 'expense-reminder';
const REMINDER_ID  = 1001;
const REMINDER_HOUR = 20; // 8 PM

export function initNotifications() {
  PushNotification.configure({
    // Called when a notification is opened or received in foreground
    onNotification(notification) {
      // nothing extra needed — tapping opens the app automatically
    },
    // Required on iOS
    requestPermissions: Platform.OS === 'ios',
  });

  // Android channel (required for Android 8+)
  PushNotification.createChannel(
    {
      channelId:   CHANNEL_ID,
      channelName: 'Expense Reminders',
      channelDescription: 'Daily reminder to log your expenses',
      importance: 4, // HIGH
      vibrate: true,
    },
    () => {} // callback
  );
}

function hasTodayExpense(expenses) {
  const today = new Date();
  return expenses.some(e => {
    const d = new Date(e.date || e.createdAt);
    return (
      d.getFullYear() === today.getFullYear() &&
      d.getMonth()    === today.getMonth()    &&
      d.getDate()     === today.getDate()
    );
  });
}

function getTodayAt8PM() {
  const d = new Date();
  d.setHours(REMINDER_HOUR, 0, 0, 0);
  // If 8 PM already passed today, schedule for tomorrow
  if (d <= new Date()) d.setDate(d.getDate() + 1);
  return d;
}

export function scheduleReminderIfNeeded(expenses) {
  // Always cancel the previous one first to avoid duplicates
  PushNotification.cancelLocalNotification(String(REMINDER_ID));

  if (hasTodayExpense(expenses)) {
    // User already logged something today — no reminder needed
    return;
  }

  PushNotification.localNotificationSchedule({
    id:        String(REMINDER_ID),
    channelId: CHANNEL_ID,
    title:     "💸 Don't forget your expenses!",
    message:   "You haven't logged any expenses today. Tap to add now.",
    date:      getTodayAt8PM(),
    allowWhileIdle: true,   // fires even in Doze mode
    repeatType: 'day',      // repeat daily
  });
}

export function cancelReminder() {
  PushNotification.cancelLocalNotification(String(REMINDER_ID));
}
