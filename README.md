# LCA — Nhóm 4

Slide seminar và demo tương tác về **Lowest Common Ancestor**, từ duyệt cha đến Binary Lifting, Euler Tour/RMQ và HLD + Segment Tree.

## Trình chiếu

Tải [slide-lca.html](slide-lca.html) về máy rồi mở bằng **Chrome hoặc Edge**.

- Bìa + 24 slide, có ghi chú và các bước minh họa.
- Demo chọn đỉnh, chạy từng bước, quay lại và cập nhật giá trị.
- Chạy offline: font, hiệu ứng, demo và số liệu đều nằm trong một file HTML.

**Gửi cho người khác:** chỉ cần gửi `slide-lca.html`.

| Phím | Chức năng |
| :--- | :--- |
| `→` / `Space` | Bước tiếp theo, sau đó chuyển slide |
| `←` | Quay lại một bước |
| `PageUp` / `PageDown` | Chuyển thẳng slide |
| `R` | Đặt lại ví dụ |
| `F` | Toàn màn hình |
| `N` / `M` | Ghi chú / Mục lục |
| `Home` / `End` | Bìa / Trang cảm ơn |

Slide 09: bấm tay 5 bước đầu, bấm tiếp để tự chạy hết DFS. Slide 22: chuyển lần lượt **Chain → Balanced → Random** bằng phím mũi tên.

## Chỉnh sửa & kiểm tra

Cần **Node.js**. Sửa nguồn trong `web-demo/`, rồi chạy:

```sh
node build-offline.cjs
node verify.cjs
node verify-motion.cjs
```

Bản `slide-lca.html` được tạo lại sau mỗi lần build. Không cần cài package để build hoặc chạy hai bộ kiểm tra trên.

| Thành phần | Nội dung |
| :--- | :--- |
| `web-demo/` | Mã nguồn slide, thuật toán và demo |
| `assets/fonts/` | Font cục bộ và giấy phép |
| `assets/source/` | Văn bản, hình tham khảo của seminar |
| `assets/benchmark/results.json` | Kết quả đo và môi trường benchmark |
| `benchmark.cjs` | Đo lại hiệu năng bằng `node benchmark.cjs` |
| `verify-browser.cjs` | Kiểm tra trình duyệt, cần Playwright và Edge |

Benchmark dùng trung vị 3 lượt đo trên máy cá nhân, không gồm hiệu ứng giao diện và không đo bộ nhớ. Sau khi đo lại, chạy build để cập nhật số liệu vào bản offline.
