# Play Store Publishing Checklist — SpendSmart

## 1. Google Play Console Setup
- [ ] Create a Google Play Developer account ($25 one-time fee)
- [ ] Create a new app in Play Console
- [ ] Set app name: **SpendSmart – Expense Tracker**
- [ ] Select category: **Finance**

---

## 2. App Signing (Release Keystore)

Generate a release keystore — keep this file SAFE, you can never change it:

```bash
keytool -genkey -v -keystore spendsmart-release.keystore \
  -alias spendsmart -keyalg RSA -keysize 2048 -validity 10000
```

Then update `android/app/build.gradle`:

```gradle
signingConfigs {
    release {
        storeFile file('spendsmart-release.keystore')
        storePassword 'YOUR_STORE_PASSWORD'
        keyAlias 'spendsmart'
        keyPassword 'YOUR_KEY_PASSWORD'
    }
}
buildTypes {
    release {
        signingConfig signingConfigs.release
        minifyEnabled true
        proguardFiles getDefaultProguardFile("proguard-android.txt"), "proguard-rules.pro"
    }
}
```

Store passwords in `android/gradle.properties` (never commit this file):
```
MYAPP_RELEASE_STORE_PASSWORD=your_password
MYAPP_RELEASE_KEY_PASSWORD=your_password
```

---

## 3. Build Release AAB (recommended over APK)

```bash
cd android && ./gradlew bundleRelease
```

Output: `android/app/build/outputs/bundle/release/app-release.aab`

---

## 4. App Version — `android/app/build.gradle`

```gradle
defaultConfig {
    versionCode 1        // increment by 1 for every upload
    versionName "1.0.0"  // user-visible version
}
```

---

## 5. Store Listing Assets Required

| Asset | Size | Notes |
|-------|------|-------|
| App icon | 512×512 PNG | No alpha/transparency |
| Feature graphic | 1024×500 PNG | Banner shown on store page |
| Screenshots (phone) | Min 2, max 8 | 16:9 or 9:16 ratio |
| Short description | Max 80 chars | See STORE_LISTING.md |
| Full description | Max 4000 chars | See STORE_LISTING.md |

---

## 6. Privacy Policy
- [ ] Host `PRIVACY_POLICY.md` at a public URL (GitHub Pages, your website, etc.)
- [ ] Add the URL in Play Console → App content → Privacy policy
- [ ] Add the URL in your store listing

---

## 7. App Content Declaration (Play Console)

Go to **Policy → App content** and complete:

- [ ] **Target audience**: 18+ (Finance app)
- [ ] **Ads**: No ads
- [ ] **Data safety form** — declare what data you collect:

| Data type | Collected | Shared | Required |
|-----------|-----------|--------|----------|
| Email address | Yes | No | Yes (account) |
| Financial info (expenses) | Yes | No | Yes (core feature) |
| SMS messages | Yes (on-device only) | No | No (optional feature) |

---

## 8. SMS Permission Declaration

Because the app uses `READ_SMS` / `RECEIVE_SMS`, Google requires a **Permissions Declaration Form**:

- Go to Play Console → Policy → App content → Sensitive permissions
- Select: **SMS**
- Justification: *"The app reads incoming bank SMS messages on-device to detect debit transactions and suggest adding them as expenses. No SMS data is transmitted off the device."*

> ⚠️ Google reviews SMS permission apps manually. Allow 3–7 days extra review time.

---

## 9. Content Rating (IARC Questionnaire)
- [ ] Complete the rating questionnaire in Play Console
- [ ] Expected rating: **Everyone** (no violence, no adult content)

---

## 10. Pre-launch Checklist
- [ ] Test on a real Android device (not just emulator)
- [ ] Test notification permission flow (Android 13+)
- [ ] Test SMS permission flow
- [ ] Test offline mode
- [ ] Verify app doesn't crash on first launch
- [ ] Check all screens on small screen (5") and large screen (6.7")
- [ ] Verify `versionCode` is 1 for first upload

---

## 11. Things to Change Before Publishing
- [ ] Replace `com.expensetracker` package name with something unique (e.g. `com.yourname.spendsmart`)
- [ ] Replace `[your-support-email@example.com]` in Privacy Policy with real email
- [ ] Replace `[Your Name / Company Name]` in Privacy Policy
- [ ] Host Privacy Policy at a real public URL
- [ ] Generate and secure your release keystore
