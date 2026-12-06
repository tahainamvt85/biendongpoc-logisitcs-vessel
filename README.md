# Trang mở ứng dụng (GitHub Pages)

Mở BDPOC Vessel & MGO bằng trình duyệt mặc định của điện thoại, kể cả khi trình duyệt đang đăng nhập một tài khoản Google bị hạn chế. Với các tài khoản này, Google chặn `script.google.com` và chuyển sang `families.google.com`.

Trang gọi Web App bằng `fetch` không kèm cookie Google. Phía máy chủ là `?raw=1` và POST `bridge` trong `src/20_WebApp.gs`. Đăng nhập, phân quyền và dữ liệu vẫn nằm ở Apps Script và Google Sheet. Trang này không chứa dữ liệu hay mật khẩu.

| File | Vai trò |
|---|---|
| `index.html` | Bản chính: `LP_EXEC` = URL `/exec` của bản chính |
| `thu/index.html` | Bản thử: `LP_EXEC` = URL `/exec` của bản thử |
| `app.js` | Tải trang hệ thống vào khung, thay `google.script.run`, `url` và `history` |
| `launcher.css` | Màn hình chờ và khung toàn màn hình |

Đưa lên GitHub Pages: chép toàn bộ thư mục này vào gốc repo, rồi vào Settings › Pages › Deploy from branch `main` / root.

Repo: `tahainamvt85/biendongpoc-logisitcs-vessel`.

- Bản chính: `https://tahainamvt85.github.io/biendongpoc-logisitcs-vessel/?page=inbox` (hoặc `?page=kpi`).
- Bản thử: thêm `thu/` vào trước `?page=`.
