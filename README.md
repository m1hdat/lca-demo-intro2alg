# LCA — Nhóm 4

Slide seminar và demo tương tác về **Lowest Common Ancestor**, giữ theme nền sáng và màu u/v/LCA nhất quán.

## Trình chiếu

Tải [slide-lca.html](slide-lca.html) rồi mở bằng **Chrome hoặc Edge**.

- Bìa + **30 slide**, có ghi chú và các bước minh họa.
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
| Binary Lifting: ý tưởng, build, hai pha truy vấn và chứng minh | 06–11 |
| Euler Tour, chứng minh RMQ, xây và truy vấn Sparse Table | 12–15 |
| So sánh ba hướng LCA, gộp hai lựa chọn RMQ | 16 |
| Ứng dụng, HLD + Segment Tree | 17–26 |
| Benchmark, lựa chọn thuật toán | 27–28 |
| Tài liệu tham khảo, cảm ơn | 29–30 |

Phần LCA bám [Outline V2](assets/source/outline-v2.txt): dùng chung cây 15 đỉnh, gốc 1 và sentinel 0. Phần HLD giữ cây 10 đỉnh riêng và thuật toán hiện có; có slide chuyển sang tác vụ dữ liệu trên đường đi.

Euler DFS: bấm tay 5 bước đầu, bấm tiếp để tự chạy hết (350 ms/bước; motion riêng không đổi nhịp các phần khác). Benchmark: lần lượt **Chain → Balanced → Random** bằng mũi tên. Mục lục cho phép chọn theo tên slide.

Phần LCA (bìa và 01–16) có Speaker Notes theo từng nhịp, mục tiêu **865 giây (14 phút 25 giây)**; thêm 15 giây giới thiệu tài liệu tham khảo ở cuối bài, tổng **880 giây (14 phút 40 giây)**. Giữ 1 phút dự phòng khi tập nói. Thời lượng phần ứng dụng/HLD/benchmark giữ nguyên 600 giây; không tự kéo tổng về 30 phút. Slide 11 chỉ giải thích vì sao không trả ngay đích chung; phản ví dụ duyệt tăng dần giữ trong Notes cho Q&A. Hai ví dụ đầu chỉ cần cặp mặc định rồi PageDown; các ví dụ phụ và preset khác giữ cho Q&A. Phím N hiện Notes trên cùng cửa sổ, không phải presenter view riêng.

Slide 08 “Hiểu công thức truy hồi” (ID 31, 40 giây): hiện công thức ngay từ đầu, đọc từ trong ra ngoài theo hai bước u → v → e; giữ ví dụ 8 → 4 → 2 ở slide 07. Các ID cũ không đổi.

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

Bộ test giữ fingerprint renderer/Notes/thời lượng phần ứng dụng của baseline `c523fa8`, đồng thời kiểm tra hàng/ô Binary Lifting trên mọi cặp và mọi nhịp. Các phép kiểm tra DOM không thay thế kiểm tra bố cục trên trình duyệt.

Benchmark dùng trung vị 3 lượt đo thật, tách build/query. LCA và HLD path max được so sánh theo hai tác vụ riêng; không đo bộ nhớ hay thời gian animation.

## Tài liệu tham khảo

Đã đối chiếu ngày 08/12/2026 với outline, thuật toán và Notes. Slide 29 hiển thị hyperlink; không tải tài nguyên từ các nguồn này khi trình chiếu offline.

- [VNOI / Topcoder — Bài toán RMQ và bài toán LCA](https://wiki.vnoi.info/translate/topcoder/Range-Minimum-Query-and-Lowest-Common-Ancestor): duyệt cha, Binary Lifting, Euler → RMQ và hai cách giải RMQ. Dùng địa chỉ Wiki hiện hành thay link vnoi.info/wiki cũ.
- [CP-Algorithms — Lowest Common Ancestor: Binary Lifting](https://cp-algorithms.com/graph/lca_binary_lifting.html): bảng tổ tiên và hai pha truy vấn; seminar dùng cấu trúc cây/gốc cố định.
- [CP-Algorithms — Lowest Common Ancestor](https://cp-algorithms.com/graph/lca.html): Euler Tour, first, min theo depth và Segment Tree.
- [CP-Algorithms — Sparse Table](https://cp-algorithms.com/data_structures/sparse-table.html): ghép hai nửa và hai khối chồng nhau cho min.
- [CP-Algorithms — Heavy-light decomposition](https://cp-algorithms.com/graph/hld.html): chọn con nặng lớn nhất, các chuỗi và Segment Tree; giữ nguyên phần HLD hiện hữu.
