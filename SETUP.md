# Expense Tracker — Setup Guide

## Prerequisites
- Node.js >= 18
- MongoDB running locally (or MongoDB Atlas URI)
- React Native CLI environment set up
- Android Studio / Xcode for device/emulator

---

## 1. Backend Setup

```bash
cd backend
npm install
# Edit .env if needed (MONGO_URI, PORT)
npm run dev
```

Backend runs at: http://localhost:5000

---

## 2. Frontend Setup

```bash
cd frontend
npm install

# Link native dependencies
npx react-native link react-native-vector-icons

# For Android
cd android && ./gradlew clean && cd ..
npx react-native run-android

# For iOS
cd ios && pod install && cd ..
npx react-native run-ios
```

---

## 3. Connect Frontend to Backend

Edit `frontend/src/config/api.js`:

- Android Emulator: use `http://10.0.2.2:5000/api`
- Real Device: use your machine's local IP, e.g. `http://192.168.1.10:5000/api`

---

## 4. SMS Detection (Android only)

1. Install the SMS listener package:
   ```bash
   npm install react-native-android-sms-listener
   ```

2. Add permissions to `android/app/src/main/AndroidManifest.xml`:
   ```xml
   <uses-permission android:name="android.permission.RECEIVE_SMS" />
   <uses-permission android:name="android.permission.READ_SMS" />
   ```

3. Uncomment the SMS listener code in `src/components/SMSPopup.js`

---

## 5. API Reference

| Method | Endpoint              | Description              |
|--------|-----------------------|--------------------------|
| POST   | /api/expense          | Add expense (smart text) |
| GET    | /api/expenses         | List all expenses        |
| DELETE | /api/expense/:id      | Delete expense           |
| GET    | /api/summary/weekly   | Last 7 days by day       |
| GET    | /api/summary/monthly  | Current month total      |
| GET    | /api/summary/category | Spending by category     |
| GET    | /api/summary/insights | Smart text insights      |

### Add Expense Examples

```json
POST /api/expense
{ "text": "50 tea" }         → Food, ₹50
{ "text": "1200 rent" }      → Bills, ₹1200
{ "text": "200 auto" }       → Transport, ₹200
{ "text": "500 medicine" }   → Health, ₹500
```

---

## 6. Example Seed Data (optional)

Run this in MongoDB shell or Compass:

```js
db.expenses.insertMany([
  { amount: 50, category: "Food", note: "tea", date: new Date() },
  { amount: 200, category: "Transport", note: "auto", date: new Date() },
  { amount: 1200, category: "Bills", note: "rent", date: new Date() },
  { amount: 300, category: "Groceries", note: "vegetables", date: new Date() },
  { amount: 150, category: "Food", note: "lunch", date: new Date() },
])
```

npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle --assets-dest android/app/src/main/res

adb install -r android/app/build/outputs/apk/debug/app-debug.apk
