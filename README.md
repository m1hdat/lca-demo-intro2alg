# LCA — Nhóm 4

Slide seminar và demo tương tác về **Lowest Common Ancestor**, giữ theme nền sáng và màu u/v/LCA nhất quán.

## Trình chiếu

Tải [slide-lca.html](slide-lca.html) rồi mở bằng **Chrome hoặc Edge**.

- Bìa + **31 slide**, có ghi chú và các bước minh họa.
- Font, KaTeX, hiệu ứng, demo và benchmark đều nhúng trong HTML, chạy offline.
- Gửi cho người khác: **chỉ cần gửi `slide-lca.html`**.

| Phím | Chức năng |
| :--- | :--- |
| `→` / `Space` | Bước tiếp theo, hết các bước mới chuyển slide |
| `←` | Lùi một bước; ở bước đầu thì về slide trước |
| `PageUp` / `PageDown` | Chuyển thẳng slide |
| `R` | Đặt lại ví dụ |
| `F` | Toàn màn hình |
| `N` / `M` | Ghi chú / Mục lục |
| `Home` / `End` | Bìa / Trang cảm ơn |

Cụm điều hướng góc trên phải chỉ hiện ở slide Thank You. Các slide còn lại luôn hiển thị tên chủ đề LCA tại vị trí này, kể cả khi di chuột; phím tắt vẫn hoạt động. Thanh dưới trái (nút bước, gợi ý phím, takeaway và badge) ẩn trên mọi slide; dùng Space/R để chạy và đặt lại minh họa. Số trang vẫn ở góc dưới phải.

## Nội dung

| Phần | Slide |
| :--- | :--- |
| Bảng đấu 8 đội → cây thư mục → cây số 1–15 | 01–03 |
| Parent Array: DFS chuẩn bị, code và demo | 04–05 |
| Binary Lifting: ý tưởng, công thức truy hồi, build, truy vấn và chứng minh | 06–11 |
| Euler Tour, chứng minh RMQ, xây và truy vấn Sparse Table | 12–15 |
| So sánh ba hướng LCA, gộp hai lựa chọn RMQ | 16 |
| Ứng dụng thực tế: mạng cây, cây tiến hóa; liên hệ cây thư mục | 17 |
| Dữ liệu đường đi, Heavy-Light Decomposition (HLD) + Segment Tree | 18–27 |
| Benchmark, lựa chọn thuật toán, tài liệu tham khảo, cảm ơn | 28–31 |

Phần LCA bám [Outline V2](assets/source/outline-v2.txt): dùng chung cây 15 đỉnh, gốc 1 và sentinel 0. Phần HLD giữ cây 10 đỉnh riêng và thuật toán hiện có; có slide chuyển sang tác vụ dữ liệu trên đường đi.

Bảng đấu ở ví dụ đầu tiên giữ nguyên cây nhị phân riêng. Các cây còn lại dùng cấu trúc tổng quát không đều, cố định qua reset: cây A có bốn con ở gốc, cây B có ba con ở gốc. Parent/depth, Euler, up và HLD head/pos được suy ra từ cấu trúc mới; số slide, số nhịp mặc định, thời gian animation và thao tác trình chiếu giữ nguyên. Các nhánh dài riêng ở slide 05–06 vẫn giữ bố cục đã chọn.

Các cây nằm ngang được chuyển sang gốc ở trên, các con phát triển xuống dưới, kể cả trong demo. Riêng hình minh họa bước nhảy ở slide 06 và hình cây dây nhỏ ở slide 05 giữ nguyên bố cục ngang cũ theo yêu cầu. Nguồn đã đồng bộ các chỉnh sửa cục bộ từ bản HTML người dùng khôi phục, gồm công thức truy hồi, tài liệu tham khảo và điều hướng bằng chuột.

Slide 17 minh họa hai ứng dụng mới: mạng được mô hình hóa thành cây (LCA và khoảng cách) và cây tiến hóa giản lược (tổ tiên chung gần nhất của mèo nhà và hổ). Ví dụ thư mục giữ ở slide 02, bổ sung ý nghĩa đỉnh/cạnh và kết quả. Notes phân biệt cây tiến hóa với phả hệ người có nhiều cha/mẹ. Slide 20 giới thiệu rõ tên đầy đủ HLD; slide 24 nhắc lại khi đánh số head/pos; slide 27 phân biệt HLD tìm LCA qua đầu chuỗi với HLD + Segment Tree truy vấn dữ liệu đường đi có cập nhật.

Euler DFS: bấm tay 5 bước đầu, bấm tiếp để tự chạy hết (350 ms/bước; motion riêng không đổi nhịp các phần khác). Benchmark: lần lượt **Chain → Balanced → Random** bằng mũi tên. Mục lục cho phép chọn theo tên slide.

Phần LCA (bìa và 01–16) có Speaker Notes theo từng nhịp, dự kiến **865 giây (14 phút 25 giây)**; phần dữ liệu đường đi/HLD/benchmark/lựa chọn giữ nguyên 600 giây, tài liệu tham khảo 15 giây. Slide ứng dụng 17 thêm 60 giây; tổng dự kiến **25 phút 40 giây**, chưa tính dự phòng. Hai ví dụ đầu chỉ cần cặp mặc định rồi PageDown; các ví dụ phụ và preset khác giữ cho Q&A. Phím N hiện Notes trên cùng cửa sổ, không phải presenter view riêng.

Hash `#slide=` dùng ID renderer ổn định, không phải số trang hiển thị; ví dụ `#slide=29&step=0` mở slide xây Sparse Table (trang 14).

## Chỉnh sửa & kiểm tra

Cần **Node.js**. Sửa nguồn trong `web-demo/`, rồi chạy:

```sh
node build-offline.cjs
node verify.cjs
node verify-motion.cjs
```

Không cần cài package cho build và hai bộ kiểm tra trên. Sau mỗi lần sửa, build lại để cập nhật bản offline.

| Thành phần | Nội dung |
| :--- | :--- |
| `web-demo/seminar-v2.js`, `.css`, `comparison.js` | Nội dung, code, công thức, thứ tự và bố cục phần LCA V2 |
| `web-demo/algorithms.js` | Lõi Parent, Binary Lifting, Euler + Sparse Table |
| `web-demo/hld.js` | Lõi HLD + Segment Tree của phần ứng dụng |
| `assets/source/` | Outline V2 và tư liệu seminar trước đó cho phần ứng dụng |
| `assets/fonts/`, `assets/vendor/katex/` | Font, KaTeX và giấy phép |
| `assets/benchmark/results.json` | Số liệu đo và môi trường benchmark |
| `benchmark.cjs` | Đo lại hiệu năng; chạy build sau khi đo |
| `tools/` | Các kiểm tra UI và trình duyệt |

`node verify-browser.cjs` cần Playwright và Edge; kiểm tra mọi nhịp ở 1920×1080 và 1280×720 khi browser context offline, ảnh kiểm tra lưu ở thư mục tạm. Có thể cài Playwright ngoài repository bằng PowerShell:

```powershell
$lcaQaRuntime = Join-Path $env:TEMP 'lca-qa-runtime'
npm.cmd install --prefix $lcaQaRuntime --no-save --package-lock=false playwright
$env:NODE_PATH = Join-Path $lcaQaRuntime 'node_modules'
node verify-browser.cjs
```

Bộ test giữ fingerprint renderer/Notes/thời lượng phần ứng dụng; kỳ vọng hình cây và các chỉ số phụ thuộc cấu trúc được cập nhật khi đổi sang cây tổng quát. Fingerprint benchmark giữ nguyên; chín nhịp của ví dụ bảng đấu đầu tiên có fingerprint riêng để bảo vệ hình cũ. Đồng thời kiểm tra hàng/ô Binary Lifting trên mọi cặp và mọi nhịp. Chạy thêm `node tools/verify-feedback-browser.cjs` với Playwright/Edge để kiểm tra tầng độ sâu và nhãn SVG, kể cả từng nhịp của 675 cặp truy vấn. Các phép kiểm tra DOM không thay thế kiểm tra bố cục trên trình duyệt.

Benchmark dùng trung vị 3 lượt đo thật, tách build/query. LCA và HLD path max được so sánh theo hai tác vụ riêng; không đo bộ nhớ hay thời gian animation.
