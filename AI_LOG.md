## Phiên làm việc ngày 26/11/2026: Xây dựng ứng dụng quản lý tài chính cá nhân (finance-planner) với Next.js 16, Prisma 7, Zod và Better Auth
- **Công cụ sử dụng:** Google Gemini
- **Mục đích:** Thiết lập cơ sở dữ liệu Neon PostgreSQL với Prisma 7, xây dựng các trang Dashboard, Transactions, Login, phát triển trọn bộ tính năng Wishlist, và xử lý các lỗi tương thích trên Next.js 16 và React 19.
- **Tóm tắt các câu hỏi (Prompts) đã dùng:**
  1. Hỏi trình tự cấu hình `prisma.config.ts`, chạy `migrate`, `generate` và sửa lỗi kiểu dữ liệu TypeScript trong `prisma/seed.ts`.
  2. Hỏi cách kiểm tra nhanh hàm định dạng tiền tệ `formatVND` trên Console và sửa lỗi cú pháp ở trang `app/dashboard/page.tsx`.
  3. Hỏi cách cài đặt `zod`, khai báo `transactionSchema`, `FormState`, và xử lý lỗi prerender (`Cache Components`) của Next.js 16 trên trang `/transactions`.
  4. Hỏi cách thêm ràng buộc không cho chọn ngày tương lai (`.refine()`) vào `transactionSchema` và bổ sung bộ lọc theo danh mục (`Category`) vào `TransactionFilters`.
  5. Hỏi nguyên nhân `FormEvent` bị gạch bỏ (deprecated) trong React 19 và cách tạo nút đăng xuất (`SignOutButton`) với Better Auth.
  6. Yêu cầu xây dựng tính năng **Wishlist** hoàn chỉnh, tách riêng `WishlistFormState`, sửa hàm `readValues()` nhận `schema` tương ứng, và thêm nút điều hướng qua lại giữa `/transactions` và `/wishlist`.
- **Giải pháp từ AI & Hành động áp dụng thực tế:**
  - Cấu hình `prisma.config.ts`, chạy đồng bộ migration lên Neon PostgreSQL, sinh Prisma Client vào `generated/prisma` và sửa lỗi kiểu dữ liệu Enum để chạy thành công `npx prisma db seed`.
  - Sửa lỗi cú pháp ở `app/dashboard/page.tsx` và tắt `cacheComponents` cùng `partialPrefetching` trong `next.config.ts` để khắc phục lỗi chặn prerender dữ liệu động trên Next.js 16.
  - Bổ sung `.refine()` kiểm tra ngày không vượt quá ngày hiện tại trong `lib/validation.ts` và thêm `<select>` lọc theo `Category` trong `app/transactions/transaction-filters.tsx`.
  - Thay thế `FormEvent` bằng `SubmitEvent<HTMLFormElement>` theo chuẩn React 19 tại `app/login/page.tsx` và tạo component `SignOutButton` gọi `authClient.signOut()`.
  - Xây dựng trọn bộ module `/wishlist` (`actions.ts`, `wishlist-form.tsx`, `page.tsx`) hỗ trợ thêm mục tiêu, đối chiếu số dư, đánh dấu "Đã mua" tự động ghi nhận khoản chi (`EXPENSE`) và xóa chống IDOR; tách riêng `WishlistFormState`, nâng cấp `readValues(formData, schema)` để đọc động theo từng schema và gắn `<Link>` chuyển trang hai chiều giữa `/transactions` và `/wishlist`.

  ## Phiên làm việc ngày 29/11/2026: Hoàn thiện kiểm thử mốc tiết kiệm, tích hợp GitHub OAuth, đồng bộ giao diện Responsive và Deploy lên Vercel
- **Công cụ sử dụng:** Google Gemini
- **Mục đích:** Sửa lỗi unit test và biến truyền vào `MilestoneNotifier`, đưa ứng dụng `finance-planner` lên Vercel, tích hợp đăng nhập bằng GitHub và thiết kế lại toàn bộ giao diện theo tông màu tối (Dark Mode) thích ứng đa màn hình.
- **Tóm tắt các câu hỏi (Prompts) đã dùng:**
  1. Gửi log lỗi `AssertionError` khi chạy `npx tsx --test lib/milestone.test.ts` ở test case thứ 4.
  2. Gửi code `app/wishlist/page.tsx` và `app/dashboard/page.tsx` để xử lý lỗi báo đỏ thiếu biến ở thẻ `<MilestoneNotifier />`.
  3. Gửi ảnh cấu trúc thư mục dự án và màn hình Vercel (`New Project`, `No Production Deployment`, `Deployments`) để nhờ hướng dẫn cấu hình và kích hoạt deploy web.
  4. Hỏi cách thay trang mặc định của Next.js bằng giao diện đăng nhập từ `app/login/page.tsx` có sẵn và bổ sung nút đăng nhập bằng GitHub.
  5. Gửi code 3 trang `transactions`, `dashboard`, `wishlist` yêu cầu thiết kế lại giao diện đồng bộ, xếp dọc trên điện thoại và mở rộng chia cột ngang trên màn hình rộng.
- **Giải pháp từ AI & Hành động áp dụng thực tế:**
  - **Sửa lỗi kiểm thử & TypeScript:** Cô lập phần tử `[sampleItems[0]]` trong `lib/milestone.test.ts` để đạt `4/4 pass`; truyền đúng cặp biến `items`/`soDu` tại `app/wishlist/page.tsx` và `wishlistItems`/`balance` tại `app/dashboard/page.tsx`.
  - **Cấu hình & kích hoạt Vercel:** Ghi đè `Build Command` thành `npx prisma generate && npm run build`, khai báo đầy đủ biến môi trường (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`) và đẩy commit lên nhánh `master` (`git push origin HEAD:master`) để khởi chạy bản Production.
  - **Xác thực GitHub OAuth & Trang chủ:** Thêm `socialProviders.github` vào `lib/auth.ts`, bổ sung nút đăng nhập GitHub trong `app/login/page.tsx` và xuất lại component này tại `app/page.tsx`.
  - **Đồng bộ giao diện Responsive:** Áp dụng bảng màu tối (`zinc-950`/`emerald`), thẻ thống kê nhanh và lưới tự thích ứng (`max-w-6xl`, `grid-cols-1` trên mobile và `lg:grid-cols-12` chia 2 cột ngang trên màn hình rộng) cho toàn bộ các trang.