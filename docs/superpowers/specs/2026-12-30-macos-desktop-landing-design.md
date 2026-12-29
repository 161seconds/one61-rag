# One61: giao diện desktop macOS + landing page

**Trạng thái:** đã duyệt 2026-12-30. Gộp thiết kế và kế hoạch triển khai.

## Mục tiêu

- Người mới hiểu One61 làm gì và hỏi được ngay từ trang đầu.
- Ứng dụng có chất macOS thật: hình nền, cửa sổ, dock; nút cửa sổ có tác dụng.
- Chữ nội dung 14–15px, không chữ nào dưới 12px, tương phản tối thiểu 4.5:1.

Không làm: tài khoản, kéo/thay đổi kích thước cửa sổ, nhiều cửa sổ, streaming.
Không chấp nhận: câu trả lời, số liệu hay đánh giá giả; mất lịch sử đã lưu; thêm thư viện.

## Các hướng đã cân nhắc

1. Chỉ chỉnh kiểu chữ và màu: rẻ, nhưng không ra chất macOS và thiếu landing.
2. **Desktop một cửa sổ + landing trên cùng hình nền (đã chọn).**
3. Desktop nhiều cửa sổ kéo thả: nhiều mã, ít giá trị cho một trợ lý chat.

## Quyết định

| Phần | Quyết định |
| --- | --- |
| Địa chỉ | Hash: rỗng = landing, `#chat`, `#documents`, `#saved`. Hash lạ = landing. FastAPI phục vụ cùng trang ở `/` và `/demo`. |
| Landing | Ô hỏi kiểu Spotlight cùng câu mẫu thật; gửi thì mở cửa sổ với câu hỏi điền sẵn, không tự gửi. Ba phần: vận đơn, quy trình, tài liệu. |
| Cửa sổ | Đỏ về landing, vàng thu xuống dock, xanh phóng to. |
| Dock | Trò chuyện, Tài liệu, Đã lưu, Tìm kiếm, Cài đặt. Điện thoại: thanh tab có nhãn. |
| Thanh bên | Chỉ lịch sử và trạng thái máy chủ. |
| Màu | Token CSS theo `data-theme`; bốn giao diện, mỗi giao diện một hình nền. |
| Chuyển cảnh | View Transitions của trình duyệt; tắt khi người dùng giảm chuyển động. |

## Kế hoạch

- [x] `data.mjs`: `viewFromHash(hash)`, kiểm thử trước.
- [x] `tailwind.css`: token, hình nền, chuyển cảnh. `Wallpaper.jsx`: SVG dùng token.
- [x] `Landing.jsx`: `Landing({ prompts, onAsk, onOpen, onFiles })`.
- [x] `App.jsx`: thanh menu, cửa sổ, dock, các màn hình và hộp thoại; giữ nguyên luồng dữ liệu.
- [x] `src/main.py`: thêm `/`. Cập nhật README và `docs/REACT_WORKSPACE.md`.
- [x] Kiểm tra: `pnpm test`, `pnpm build`, duyệt bằng trình duyệt ở 1440, 1024, 390px, đủ bốn giao diện.

## Dễ hỏng, cần kiểm tra

- Nút Back của trình duyệt giữa landing và chat.
- Hỏi từ landing khi đang có cuộc trò chuyện cũ: mở cuộc mới, không ghi đè bản nháp.
- Thu nhỏ khi đang trả lời: câu trả lời không mất, không chạy lại từ đầu.
- Trình duyệt không có View Transitions.
- Lịch sử `one61.workspace.v1` cũ vẫn đọc được.
