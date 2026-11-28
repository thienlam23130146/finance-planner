# Finance Planner — Ứng dụng Quản lý Tài chính Cá nhân

**Finance Planner** là ứng dụng web quản lý thu chi cá nhân, hỗ trợ theo dõi dòng tiền theo danh mục, thiết lập hạn mức ngân sách hằng tháng và tích lũy mục tiêu mua sắm (Wishlist). Ứng dụng cung cấp bảng điều khiển trực quan với biểu đồ phân bổ chi tiêu, xu hướng thu – chi 6 tháng gần nhất cùng hệ thống cảnh báo tự động khi chạm các mốc tiết kiệm hoặc vượt ngưỡng ngân sách.

- **Link Production:** https://finance-planner-thienlam23130146.vercel.app
- **Tài khoản Demo:**
  - **Email:** `maclian.me@gmail.com` 
  - **Mật khẩu:** `1234567890` 

---

## Ảnh chụp các màn hình chính

| Trang Đăng nhập (Sáng / Tối) | Bảng điều khiển tổng quan (`/dashboard`) |
| :---: | :---: |
| ![Màn hình đăng nhập](docs/screenshots/login.png) | ![Bảng điều khiển tổng quan](docs/screenshots/dashboard.png) |

| Quản lý Giao dịch (`/transactions`) | Mục tiêu Wishlist & Ngân sách (`/wishlist`, `/budgets`) |
| :---: | :---: |
| ![Quản lý giao dịch](docs/screenshots/transactions.png) | ![Wishlist và Ngân sách](docs/screenshots/wishlist.png) |

| Quản lý Giao dịch (`/transactions`) |
| :---: |
| ![Wishlist và Ngân sách](docs/screenshots/budgets.png) |

---

## Công nghệ và phiên bản chính

| Thành phần | Công nghệ / Thư viện | Phiên bản |
| :--- | :--- | :--- |
| **Runtime** | Node.js | `24.21.0` |
| **Framework** | Next.js App Router, Server Actions, Proxy | `16.4.6` |
| **UI Library** | React, React DOM | `19.3.0` |
| **Ngôn ngữ** | TypeScript | `5.9.3` |
| **Styling** | Tailwind CSS, shadcn/ui, Base UI | `Tailwind 4.3.3` |
| **Database & ORM** | PostgreSQL, Prisma ORM | `Prisma 7.10.1` |
| **Xác thực** | Better Auth, email/password và GitHub OAuth | `1.7.28` |
| **Validation** | Zod | `4.6.7` |
| **Biểu đồ & Animation 3D** | Recharts, Three.js | `Recharts 3.8.0`, `Three.js 0.187.0` |
| **Thông báo & Theme** | Sonner, next-themes | `Sonner 2.0.8`, `next-themes 0.4.6` |
| **Kiểm thử** | Vitest, jsdom | `Vitest 5.1.1`, `jsdom 31.0.1` |
| **Linting** | ESLint | `9.39.5` |

---

## Hướng dẫn chạy Local

### 1. Yêu cầu môi trường
- **Node.js 24** trở lên và `npm`.
- Một cơ sở dữ liệu **PostgreSQL** (local hoặc Neon Serverless Postgres).
- Tạo file .env như mẫu .env.example trong code

### 2. Chạy migration để tạo bảng và sinh Prisma Client
npx prisma migrate dev

### 3. Nạp dữ liệu mẫu (tài khoản demo & giao dịch mẫu)
npx prisma db seed

### 4. Khởi động server phát triển ở cổng 3000
npm run dev

---

## Các tính nay hiện hành

- [x] Xác thực & hồ sơ
- Đăng ký/đăng nhập bằng email + mật khẩu và bằng GitHub (Better Auth).
- Hiển thị tên người dùng, nút đăng xuất.
- Mọi dữ liệu thuộc về một người dùng; kiểm tra phía server trong từng page, ServerAction, Route Handler.

- [x] Quản lý giao dịch (CRUD)
- Thêm, xem, sửa, xoá giao dịch.
- Mỗi giao dịch có: số tiền (VND, số nguyên dương), mô tả (1–120 ký tự), loại (Thunhập/Chi tiêu), danh mục (Ăn uống, Di chuyển, Giải trí, Mua sắm, Hoá đơn, Lương,Đầu tư, Khác), ngày.
- Validate bằng Zod phía server; lỗi hiển thị dưới từng ô; thông báo thành công/thất bại.

- [x] Quản lý wishlist (CRUD)
- Thêm, xem, sửa, xoá món đồ mong muốn.
- Mỗi món có: tên, giá (VND), mức ưu tiên (Thấp/Trung bình/Cao)
- Thanh tiến độ = số dư ÷ giá × 100%, giới hạn trong 0–100% (số dư âm → 0%).

- [x] Dashboard & biểu đồ
- Số dư hiện tại nổi bật = Tổng thu − Tổng chi.
- Biểu đồ tròn tỉ lệ chi tiêu theo danh mục trong tháng hiện tại (shadcn Chart) kèm bảngsố liệu thay thế cho trình đọc màn hình.
- Tiến độ các món wishlist.

- [x] Lọc & tìm kiếm
- Lọc theo thời gian: Tháng này / Tháng trước / Tất cả.
- Lọc theo danh mục và theo loại (Thu/Chi).
- Trạng thái lọc nằm trên URL (chia sẻ được link), lọc phía server.

- [x] Thông báo mốc tiết kiệm
- Khi số dư vượt 50%, 75%, 100% giá của một món wishlist → toast chúc mừng (ví dụ:“Bạn đã tiết kiệm được 50% cho chiếc laptop mới!”).
- Không lặp lại thông báo cho mốc đã báo.
- Logic xác định mốc là hàm thuần có unit test.

## Tính năng mở rộng
- [x] Ngân sách theo danh mục mỗi tháng + cảnh báo khi vượt 80%/100%.
- [x] Báo cáo so sánh các tháng (biểu đồ cột) và xu hướng chi tiêu.
