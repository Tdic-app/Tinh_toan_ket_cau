# Tính dầm cầu dự ứng lực

App web tính và kiểm toán dầm cầu dự ứng lực nhịp giản đơn theo TCVN 11823:2017. Công ty TDIC.

Loại dầm: Super-T có khấc và không khấc, bản rỗng (căng trước); dầm I và dầm T (căng sau).

## Dùng ngay

- **Có mạng:** mở `index.html` qua GitHub Pages (cách bật ở dưới).
- **Không có mạng:** tải `ban-doc-lap/tinh-dam-cau-dul.html` rồi mở bằng Chrome hoặc Edge.

App chạy hoàn toàn trên trình duyệt, không gửi số liệu đi đâu. Số liệu đang nhập được nhớ trong trình duyệt của từng máy. Dùng nút "Lưu số liệu" để giữ thành tệp.

## Đưa lên GitHub

1. Tạo kho mới trên GitHub.
2. Chọn "uploading an existing file", kéo toàn bộ nội dung trong thư mục này vào, bấm "Commit changes".
3. Vào Settings, chọn Pages. Ở Source chọn "Deploy from a branch", nhánh `main`, thư mục `/ (root)`, bấm Save.
4. Sau ít phút, trang chạy tại `https://<tên-tài-khoản>.github.io/<tên-kho>/`.

Tệp `.nojekyll` có thể bị ẩn trên máy. Thiếu tệp này app vẫn chạy.

## Các tệp

| Tệp | Nội dung |
|---|---|
| `index.html` | Giao diện, nhập số liệu |
| `tinh.js` | Tính nội lực, mất mát, ứng suất, uốn, cắt, cắt trượt, vùng neo; số liệu mẫu |
| `daudam.js` | Mô hình chống và giằng đầu dầm Super-T |
| `kiemtra.js` | Rà số liệu nhập theo TCVN, đối chiếu AASHTO |
| `hinh.js` | Hình vẽ mặt cắt, bố trí cáp |
| `xlsx.js` | Bản tính Excel có công thức |
| `xuat.js` | Bản tính Word, gọi xuất Excel |
| `tdic.css`, `logo.png` | Kiểu hiển thị, logo |
| `ban-doc-lap/` | Bản một tệp, chạy không cần mạng |
| `kiem-tra/chay-mau.js` | Kiểm nhanh sáu dầm mẫu sau khi sửa mã |

Thư viện tải từ jsDelivr khi xuất tệp: ExcelJS 4.4.0 và docx 8.5.0, đều theo giấy phép MIT. Bản một tệp đã kèm sẵn hai thư viện này.

## Sửa mã

Sau khi sửa, chạy `node kiem-tra/chay-mau.js` (cần Node.js). Sáu dòng đều ghi "KHỚP" là không làm lệch kết quả cũ. Nếu cố ý đổi công thức thì cập nhật trị chuẩn trong tệp đó. Bản trong `ban-doc-lap/` không tự đổi theo.

## Căn cứ

TCVN 11823:2017 Phần 2, 3, 4, 5 và 9. Chỗ TCVN không quy định hoặc in sai thì theo AASHTO LRFD: ưu tiên bản 7 (bản TCVN dựa vào), ghi rõ bản, điều và lý do. Mỗi bản tính xuất ra có bảng ghi chú giải trình các chỗ dùng khác bản in.

## Giới hạn

- Chỉ tính dầm giản đơn. Chưa có bản mặt cầu, dầm ngang, bản liên tục nhiệt, vùng cục bộ sau bản neo.
- Kết quả chưa được đối chứng bằng phần mềm thứ ba. Người tính và chủ trì chịu trách nhiệm kiểm tra trước khi đưa vào hồ sơ.
- Số liệu mẫu lấy từ bản vẽ, bản tính của các dự án đã làm, không dùng thay cho số liệu dự án mới.

Xem thay đổi trong `CHANGELOG.md`.
