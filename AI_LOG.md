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