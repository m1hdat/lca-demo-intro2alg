# LCA — Nhóm 4

Slide seminar và demo tương tác về **Lowest Common Ancestor**, giữ theme nền sáng và màu u/v/LCA nhất quán.

## Trình chiếu

Tải [slide-lca.html](slide-lca.html) rồi mở bằng **Chrome hoặc Edge**.

- Bìa + **27 slide**, có ghi chú và các bước minh họa.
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
| Binary Lifting: ý tưởng, build, hai pha truy vấn và chứng minh | 06–10 |
| Euler Tour, chứng minh RMQ và hai khối Sparse Table | 11–13 |
| So sánh ba hướng LCA, gộp hai lựa chọn RMQ | 14 |
| Ứng dụng, HLD + Segment Tree | 15–24 |
| Benchmark, lựa chọn thuật toán, cảm ơn | 25–27 |

Phần LCA bám [Outline V2](assets/source/outline-v2.txt): dùng chung cây 15 đỉnh, gốc 1 và sentinel 0. Phần HLD giữ cây 10 đỉnh riêng và thuật toán hiện có; có slide chuyển sang tác vụ dữ liệu trên đường đi.

Euler DFS: bấm tay 5 bước đầu, bấm tiếp để tự chạy hết. Benchmark: lần lượt **Chain → Balanced → Random** bằng mũi tên. Mục lục cho phép chọn theo tên slide.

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

`node verify-browser.cjs` cần Playwright và Edge; ảnh kiểm tra lưu ở thư mục tạm. Các phép kiểm tra DOM không thay thế kiểm tra bố cục trên trình duyệt.

Benchmark dùng trung vị 3 lượt đo thật, tách build/query. LCA và HLD path max được so sánh theo hai tác vụ riêng; không đo bộ nhớ hay thời gian animation.
