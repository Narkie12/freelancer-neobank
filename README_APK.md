# Basin — Freelancer Neobank Android App

Basin is a neobank designed for freelancers that turns irregular feast-and-famine payments into a steady wage through weekly automated ritual sweeps.

---

## 🌟 Key Features
1. **Clean Slate & Zero Dummy Clutter**:
   - Every new user starts with a clean slate.
   - Interactive 3-step onboarding flow (Name, Currency selection, Baseline salary, Initial jars).
2. **Personalized to Every User**:
   - Custom currency symbols (`$`, `€`, `£`, `CA$`, `A$`, `¥`, `₹`, `₦`).
   - Profile avatar initials and customized jars.
   - Settings sheet to adjust baseline or trigger a complete **Clean Slate Reset**.
3. **Persistent Local Storage**:
   - All custom jars, sweep transactions, streak counts, and wage allocations are persisted reliably in LocalStorage.
4. **Capacitor Native Android Project**:
   - Fully synced Android native project ready in `./android`.

---

## 📱 How to Get Your Installable APK

### Option A: Automatic Online Build (Zero Setup on your PC)
This repository includes an automated GitHub Actions workflow (`.github/workflows/build-apk.yml`):
1. Push this folder to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Basin neobank APK setup"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```
2. In GitHub, navigate to **Actions** -> **Build Android APK** -> **Run workflow**.
3. Once completed (approx. 2-3 mins), download the generated **`Basin-app-debug.apk`** artifact directly from the workflow summary and install it on any Android device!

---

### Option B: Local Build with Android Studio
If you install Android Studio:
1. Open **Android Studio**.
2. Select **Open an Existing Project** and choose the `android` folder in this directory:
   `c:\Users\LENOVO\Downloads\freelancer-neobank-app-design\android`
3. Click **Build** -> **Build Bundle(s) / APK(s)** -> **Build APK(s)**.
4. Android Studio will compile the APK to:
   `android/app/build/outputs/apk/debug/app-debug.apk`

---

### Option C: Local Command Line (Gradle)
Once Java (JDK 17+) and Android SDK are installed:
```bash
npm run build
npx cap sync android
cd android
.\gradlew.bat assembleDebug
```
The APK will be created at: `android\app\build\outputs\apk\debug\app-debug.apk`.
