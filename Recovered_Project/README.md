# Recovered_Project (`MY HCMUTE` / `UNIVERSAL-UIS-APP`)

Project React Native (`0.80.2`, TypeScript, Hermes + New Architecture) tái dựng từ phân tích tĩnh APK/Hermes Bytecode v96.

## Cấu trúc thư mục
- `index.js`, `App.tsx`, `app.json`: Entry point & cây Provider tái dựng từ Metro Module `0` và `491`.
- `src/config/`: Cấu hình môi trường (`environment.ts`, `api.config.ts`, `constants.ts`).
- `src/api/`: `endpoints.ts` (`147` endpoints), `client.ts`, `interceptors.ts`, `errors.ts`, `mockAdapter.ts`.
- `src/services/` & `src/repositories/`: Services theo domain (`auth`, `student`, `courseRegistration`, `lecturer`, `healthcare`, `admission`) và repositories.
- `src/navigation/`: `RootNavigator`, `StudentStack`, `LecturerStack`, `SharedStack`, `navigationRef`.
- `src/screens/`: `52` tệp màn hình (`auth`, `student`, `lecturer`, `shared`).
- `src/store/`: `ReduxStore`, `appConfigSlice`, `authSlice`, `studentInformationSlice`, `professorInformationSlice`.
- `src/hooks/`, `src/components/`, `src/utils/`, `src/types/`, `src/assets/`.
- `patches/`: Bản vá `react-native-gesture-handler+2.24.0.patch` tự động chạy qua `postinstall`.
- `android/`: Cấu hình Gradle `8.13` (`psctelecom.uis.universal.hcmute`, `versionCode 493`, `versionName 1.0.18`).

## Hướng dẫn build sạch
```powershell
Copy-Item .env.example .env
# Điền các giá trị thực (API_ENDPOINT, API_KEY, CLIENT_ID, ...) vào .env (file đã được .gitignore loại trừ)
npm install
npm run typecheck
npm run lint
npm test
npm run bundle:android
cd android
.\gradlew.bat assembleDebug --no-daemon
```
