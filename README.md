# APK Reverse Engineering & React Native Source Reconstruction

Project React Native (`0.80.2`, Hermes Bytecode v96, New Architecture) tái dựng đầy đủ cho ứng dụng `MY HCMUTE` (`psctelecom.uis.universal.hcmute`, `1.0.18` / `versionCode 493`).

## Sản phẩm chính
- `Recovered_Project/`: Project React Native hoàn chỉnh (`140` tệp TS/TSX trong `src/` + `App.tsx` + `index.js`, `70` màn hình nối đầy đủ `4` Navigators, `147` API endpoints + SignalR `/hubs/attendance`, `7/7` khóa cấu hình client giải mã từ `libreact-native-keys.so`, Android Gradle `8.13`, `patches/`, `scripts/`, `__tests__/`).
- `Recovered_Project.zip`: Gói nén mã nguồn sạch (`231` tệp, `5,994,880` bytes).
- `app-debug.apk`: Debug APK build thành công (`143,227,380` bytes, SHA-256 `940E84E1F920DDB4AD314158EB48868BF76C70BE1D4BFE423992FAFA0F2C76D0`).
- `MERGED_REPORTS.md`: Báo cáo hợp nhất toàn bộ `24` báo cáo Markdown từ `Reports/` & `APK_Extracted/10_Reports/`.

## Thư mục báo cáo & Checkpoint (`Reports/`)
- Tổng hợp, kiểm toán & đối chiếu: `Reports/CONSOLIDATED_REPORT.md`, `Reports/FULL_WIRING_MATRIX.md`, `Reports/FULL_WIRING_MATRIX.json`, `Reports/KEYS_REVERIFICATION_REPORT.md`, `Reports/BUILD_LOG.md`, `Reports/RECOVERY_STATUS.md`, `Reports/FUNCTIONAL_FIDELITY_REPORT.md`, `Reports/TEST_REPORT.md`, `Reports/RUNTIME_REPORT.md`, `Reports/FINAL_AUDIT.md`, `Reports/UNRECOVERED_COMPONENTS.md`.
- Ánh xạ kiến trúc & API: `Reports/MODULE_MAPPING.md`, `Reports/SCREEN_MAPPING.md`, `Reports/DEPENDENCY_MAPPING.md`, `Reports/NATIVE_MODULES.md`, `Reports/BUSINESS_LOGIC_MAPPING.md`, `Reports/API_INVENTORY.md`, `Reports/API_INVENTORY.json`, `Reports/API_CONFIGURATION.md`, `Reports/API_CALL_MAPPING.md`, `Reports/API_CONTRACTS.md`, `Reports/API_CONTRACTS_VERIFIED.json`, `Reports/OPENAPI.yaml`, `Reports/CLIENT_CONFIG_EXTRACTED.json`, `Reports/DISCOVERED_APP_MODULES.json`.
- Checkpoints & dữ liệu phụ trợ: `Reports/CHECKPOINT.md`, `Reports/NEXT_TASKS.md`, `Reports/TASK_QUEUE.json`, `Reports/RECOVERY_PROGRESS.json`, `Reports/MODULE_STATUS.json`, `Reports/SCREEN_STATUS.json`, `Reports/API_STATUS.json`, `Reports/DEPENDENCY_STATUS.json`, `Reports/TEST_STATUS.json`, `Reports/directory_tree.md`, `Reports/ALL_MERGED.txt`.
