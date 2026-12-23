# Nhật Ký Chung — Android WebView wrapper

Dự án Android Studio bọc ứng dụng web đã gửi thành ứng dụng Android. Package: `vn.nhatkychung.app`, versionName `1.2`.

## Tạo APK
1. Cài Android Studio bản mới và Android SDK Platform 35.
2. Mở thư mục `NhatKyChung-Android` bằng Android Studio.
3. Chờ Gradle Sync hoàn tất (cần Internet để tải Android Gradle Plugin và AndroidX WebKit).
4. Chọn **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
5. APK debug nằm tại `app/build/outputs/apk/debug/app-debug.apk`.

## Ghi chú quan trọng
- Bản gốc bạn gửi là ứng dụng web, chưa phải dự án Android. Wrapper này dùng Android WebView và `WebViewAssetLoader` để cung cấp secure origin cho camera/vị trí.
- `vendor/supabase.js` và `writing-scene.js` được tham chiếu trong HTML gốc nhưng không có trong các tệp đã tải lên. Để tránh lỗi khởi động, bản Android thay SDK Supabase bằng CDN chính thức `@supabase/supabase-js@2` và bỏ script `writing-scene.js` (không có file nguồn). Vì vậy lần đầu mở cần Internet.
- Cấu hình Supabase publishable key được giữ nguyên như file `config.js` bạn cung cấp. Không đưa service-role key vào ứng dụng.
- Android sẽ hỏi quyền camera, micro, vị trí và thông báo khi chức năng tương ứng cần dùng. Thông báo đẩy từ máy chủ vẫn cần cấu hình push/FCM riêng; nút kiểm tra thông báo cục bộ có bridge native.
- APK chưa được build trong môi trường này vì không có Android SDK/Gradle được cài đặt. Đây là project Android Studio đầy đủ để build APK trên máy có Android Studio.
