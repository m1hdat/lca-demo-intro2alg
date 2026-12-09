const SLIDE_CONTENT = [
  {
    "title": "Lowest Common Ancestor",
    "label": "",
    "time": 0,
    "notes": [
      "Chào lớp. Nhóm 4 trình bày Lowest Common Ancestor: bắt đầu từ điểm hội tụ trên cây, sau đó mở rộng tới dữ liệu trên đường đi.",
      "Bìa không đánh số. Nhấn Tiến để vào Slide 01."
    ]
  },
  {
    "title": "Hai đội gặp nhau sớm nhất ở vòng nào?",
    "label": "ĐẶT VẤN ĐỀ",
    "time": 95,
    "notes": [
      "Mời lớp chọn hai đội, đoán trong 15–20 giây. Bảng này giả định các nhánh; ta hỏi khả năng gặp nhau sớm nhất nếu cả hai cùng thắng.",
      "[CLICK 1] Từ hai lá lên trận đầu. [CLICK 2] Tiếp tục lên nếu chưa gặp. [CLICK 3] Với cặp mặc định A–F, hai đường hội tụ ở chung kết. Cặp cùng nhánh có thể gặp sớm hơn.",
      "Điểm hội tụ đầu tiên gợi ý quan hệ tổ tiên trên cây. Chuyển sang mô hình thiết bị để mở rộng câu hỏi."
    ]
  },
  {
    "title": "Từ bảng đấu sang truy vấn trên cây",
    "label": "MẠNG THIẾT BỊ DẠNG CÂY",
    "time": 85,
    "notes": [
      "Nhắc lại hình học của bảng đấu: các nhánh nối lên một điểm chung. Mỗi đỉnh ở đây là thiết bị, cạnh là kết nối trong mô hình cây.",
      "Mạng thực có thể có chu trình; không áp dụng LCA trực tiếp cho mọi mạng. Với 100.000 thiết bị và nhiều truy vấn, đi từng cha có còn đủ nhanh? Khi giá trị thay đổi thì sao?",
      "[CLICK 1] Hai đường từ 8 và 10 hội tụ tại 1. [CLICK 2] Đếm 3 cạnh ở mỗi nhánh: khoảng cách 6. Câu hỏi giá trị sẽ cần dữ liệu và cấu trúc mới."
    ]
  },
  {
    "title": "Định nghĩa Lowest Common Ancestor",
    "label": "CÂY A · GỐC 1",
    "time": 130,
    "notes": [
      "Định nghĩa ancestor là các đỉnh trên đường từ gốc tới đỉnh, gồm chính đỉnh đó. Depth đếm số cạnh từ gốc. LCA phụ thuộc gốc đã chọn.",
      "[CLICK 1] LCA(8,7)=1. [CLICK 2] Với (8,9), các tổ tiên chung là 1,2,5; 5 sâu nhất. [CLICK 3] LCA(5,8)=5 vì cho phép một đỉnh là tổ tiên của chính nó.",
      "Chốt định nghĩa: trong các tổ tiên chung, chọn đỉnh có độ sâu lớn nhất. Không cần công thức khoảng cách ở trang định nghĩa này."
    ]
  },
  {
    "title": "Tìm LCA bằng Parent Array",
    "label": "ĐI TỪNG CHA",
    "time": 110,
    "notes": [
      "Đã có parent và depth sau DFS O(n). Duyệt cha chỉ dùng O(n) bộ nhớ. h là chiều cao cây.",
      "[CLICK 1] 8→5 để cân bằng depth với 7. [CLICK 2] (5,7)→(2,3). [CLICK 3] (2,3)→(1,1). [CLICK 4] Giữ kết quả LCA=1.",
      "Trên cây dây, đi từng cạnh có thể mất O(n). Nguyên nhân chậm chính là số lần di chuyển."
    ]
  },
  {
    "title": "Nhảy theo lũy thừa của hai",
    "label": "BINARY LIFTING",
    "time": 95,
    "notes": [
      "Số 13 ở đây là số cạnh cần đi lên, không phải ID đỉnh. Mọi số nguyên đều biểu diễn bằng tổng các lũy thừa của hai.",
      "[CLICK 1] Đi 8 cạnh. [CLICK 2] Đi thêm 4 cạnh. [CLICK 3] Đi 1 cạnh. Tổng 13 cạnh nhưng chỉ 3 thao tác tra bảng.",
      "Số bit cần xét là O(log n); ta chuẩn bị trước đích đến cho mỗi lũy thừa của hai."
    ]
  },
  {
    "title": "Tiền xử lý bảng up",
    "label": "BINARY LIFTING",
    "time": 115,
    "notes": [
      "Định nghĩa up[u][k] theo đỉnh trước, mức k sau. Lõi cũ lưu vật lý up[k][u], giao diện chuyển lại ký hiệu toán học này.",
      "[CLICK 1] Hai nửa đều dài 2^(k−1). [CLICK 2] Ghép hai lần tra bảng. [CLICK 3] up[8][0]=5, up[5][0]=2 nên up[8][1]=2. Ba ô được tô là hai ô nguồn và ô đích.",
      "Điền mức k tăng dần. Mỗi mức tính cho n đỉnh, có O(log n) mức."
    ]
  },
  {
    "title": "Truy vấn LCA bằng Binary Lifting",
    "label": "CÂY A · LCA(8,7)",
    "time": 180,
    "notes": [
      "Hai pha: cân bằng depth, rồi xét k giảm dần. Mức cao hơn chiều cao cây cùng trỏ gốc nên có thể bỏ qua trên slide. Demo đầy đủ vẫn hiển thị các mức đó.",
      "[CLICK 1] Nâng 8→5. [CLICK 2] k=1: đích thử đều 1, KHÔNG di chuyển; viền đứt là thử. [CLICK 3] k=0: 2 khác 3, chấp nhận nhảy tới (2,3). [CLICK 4] Trả parent[2]=1.",
      "Có thể mở demo, đổi cặp, xem k và depth. Đóng bằng Về slide hoặc Escape, trở lại đúng nhịp này."
    ]
  },
  {
    "title": "Tính đúng đắn và chi phí của Binary Lifting",
    "label": "BINARY LIFTING",
    "time": 90,
    "notes": [
      "Bất biến: hai đỉnh cùng độ sâu và có cùng LCA ban đầu. Khi tổ tiên thử khác nhau, chúng không thể ở trên hay bằng LCA: ở cùng độ sâu từ LCA trở lên sẽ trùng. Vì thế bước nhảy giữ cả hai dưới LCA.",
      "Trên hình kết luận: tại k=0, nếu cha khác nhau thì đã nhảy. Xét xong các mức, hai đỉnh khác nhau nhưng cha giống nhau, nên cha ấy là LCA. Nếu đã trùng sau cân bằng thì trả ngay.",
      "Có O(log n) mức; mỗi mức O(1) tra cứu."
    ]
  },
  {
    "title": "Tạo Euler Tour bằng DFS",
    "label": "CÂY A · CHỈ SỐ TỪ 0",
    "time": 120,
    "notes": [
      "DFS duyệt con theo ID tăng dần. Ghi đỉnh ngay khi vào và mỗi lần quay về từ một con.",
      "[CLICK 1] 1→2, ghi 2. [CLICK 2] 2→4, ghi 4. [CLICK 3] Quay 4→2, ghi lại 2. [CLICK 4] 2→5. [CLICK 5] 5→8: first[8]=5. [CLICK 6] Quay về 5.",
      "Bấm tay 5 bước đầu đến đỉnh 8. Bấm → hoặc Space lần nữa để tự chạy phần DFS còn lại, mỗi lần đi xuống hoặc quay lui đều ghi thêm một phần tử. Khi quay về gốc 1 tại index 18, bảng đủ 19 phần tử và tự dừng; bấm tiếp mới sang Slide 10.",
      "Mỗi cạnh qua hai lần, cộng gốc đầu tiên nên dãy có 2(n−1)+1=2n−1. Có thể bấm Chạy ví dụ để tự chạy đến khi hoàn tất."
    ]
  },
  {
    "title": "Đưa LCA về RMQ",
    "label": "EULER TOUR · CÂY A",
    "time": 120,
    "notes": [
      "RMQ phải tìm độ sâu nhỏ nhất, không phải ID nhỏ nhất. Cấu trúc dữ liệu trả vị trí Euler đạt min, rồi đọc đỉnh ở cùng cột.",
      "[CLICK 1] Tô đoạn [first[8],first[10]]=[5,13], hai đầu đều được lấy. [CLICK 2] Min depth=0 tại index 10, Euler[10]=1.",
      "Giữa hai lần xuất hiện đầu, DFS phải đi qua LCA để đổi nhánh và chưa ra khỏi cây con của LCA. Vì vậy độ sâu nhỏ nhất trong đoạn chính là depth LCA. Nếu một đỉnh là tổ tiên đỉnh kia, đoạn vẫn chứa chính tổ tiên đó."
    ]
  },
  {
    "title": "So sánh hai cách giải RMQ",
    "label": "EULER TOUR + RMQ",
    "time": 60,
    "notes": [
      "n là số đỉnh, dãy Euler dài 2n−1 nên các chi phí giữ nguyên theo bậc n. Euler DFS bản thân tốn O(n).",
      "RMQ là bài toán min trên đoạn. Segment Tree và Sparse Table là hai cách giải. Hai đoạn Sparse Table có thể chồng nhau vì min có tính lũy đẳng. Không giảng lại toàn bộ RMQ của nhóm trước.",
      "Chuyển cây rõ ràng: đỉnh 8 có cha 5 ở Cây A, cha 4 ở Cây B."
    ]
  },
  {
    "title": "Từ Binary Lifting đến truy vấn đường đi",
    "label": "CÂY B · GIÁ TRỊ TẠI ĐỈNH",
    "time": 35,
    "notes": [
      "Cây B giữ nguyên cấu trúc và cặp (8,10). Dùng đúng LOADS trước cập nhật của HLD: các đỉnh 1..10 có giá trị 4,7,5,3,2,8,1,6,2,10. ID nằm trong nút; giá trị ghi dưới nút, có nhãn. Dấu * tại 5,7,9 giữ quy ước giá trị mẫu của HLD.",
      "[CLICK 1] Tô đường 8–4–2–1–3–6–10; giá trị tương ứng 6,3,7,4,5,8,10. Lấy cả đầu mút 8,10 và LCA 1. Max=10 tại đỉnh 10, không phải max trọng số cạnh. Binary Lifting có thể tiền xử lý thêm max trên các bước nhảy khi giá trị đỉnh không thay đổi; truy vấn O(log n). Khi ghép hai nửa đường đi, bảo đảm tính cả LCA; lặp LCA không đổi kết quả max. Chuyển: nếu giá trị tại một đỉnh thay đổi thì xử lý thế nào?"
    ]
  },
  {
    "title": "Vấn đề cập nhật",
    "label": "TẢI XỬ LÝ TẠI ĐỈNH",
    "time": 35,
    "notes": [
      "[CLICK 1] Thay giá trị đỉnh 10 từ 10 thành 1. Ta cần kết quả truy vấn phản ánh giá trị mới. Cùng bộ giá trị và đường đi vừa minh họa: max phải đổi từ 10 thành 8.",
      "Duyệt trực tiếp có tổng O(nq) nếu có q truy vấn max. Cách xây lại toàn bộ bảng max sau mỗi cập nhật tốn O(n log n); đây là cách so sánh cụ thể, không khẳng định mọi biến thể đều phải làm vậy."
    ]
  },
  {
    "title": "Gợi ý từ mảng",
    "label": "HLD + SEGMENT TREE",
    "time": 25,
    "notes": [
      "[CLICK 1] Cùng nhóm đỉnh sáng lên trên cây và mảng. Đặt a[pos[u]]=value[u]. Segment Tree không tự xử lý cây; ta phải ánh xạ đường đi thành các đoạn.",
      "Nếu số đoạn vẫn tuyến tính, chưa đạt mục tiêu. Cách chọn chuỗi là phần quan trọng tiếp theo."
    ]
  },
  {
    "title": "Vì sao cách cắt chuỗi quan trọng?",
    "label": "CÙNG MỘT CÂY XƯƠNG CÁ",
    "time": 40,
    "notes": [
      "Hai hình dùng đúng cùng tọa độ, kích thước và dữ liệu; đường truy vấn đánh dấu bằng các đỉnh xanh dương. Nét dày là cạnh nối trong chuỗi, nét đứt là ranh giới.",
      "[CLICK 1] Cách trái khiến mỗi bước lên trục dọc đổi chuỗi: O(n) đoạn. Cách phải giữ trục dọc trong một chuỗi. Ví dụ xương cá ưu tiên trục dọc khi hòa ở cuối; Cây B dùng quy tắc ID nhỏ hơn."
    ]
  },
  {
    "title": "Con nặng và con nhẹ",
    "label": "CÂY B · KÍCH THƯỚC CÂY CON",
    "time": 40,
    "notes": [
      "[CLICK 1] Hiện size. Theo ID 1–10: 10,4,4,3,1,3,1,1,1,1. Tại gốc, hai cây con 2 và 3 cùng size 4; chọn 2 theo ID nhỏ hơn.",
      "[CLICK 2] Nối các cạnh nặng thành chuỗi. Khi bằng nhau, Cây B chọn ID nhỏ: 4→7 và 6→9. Đây là quy ước xác định thứ tự, không ảnh hưởng bậc độ phức tạp."
    ]
  },
  {
    "title": "Vì sao đường đi chỉ qua O(log n) chuỗi?",
    "label": "CẠNH NHẸ LÀM GIẢM HƠN MỘT NỬA",
    "time": 40,
    "notes": [
      "Với v là con nhẹ và h là con nặng, size[v]≤size[h] và size[v]+size[h]≤size[u]−1. Suy ra 2size[v]≤size[u]−1, do đó size[v]<size[u]/2.",
      "[CLICK 1] Mỗi cạnh nhẹ giảm hơn nửa kích thước theo hướng đi xuống. [CLICK 2] Chia đường đi tại LCA, áp dụng cho hai nửa. [CLICK 3] Với n≤10^5, số cạnh nhẹ mỗi nửa không quá floor(log2 10^5)=16. Số chuỗi là số cạnh nhẹ cộng một."
    ]
  },
  {
    "title": "Sắp xếp chuỗi vào mảng",
    "label": "CÂY B · POS TỪ 1",
    "time": 40,
    "notes": [
      "DFS thứ nhất tính size và heavy (Slide 16). DFS thứ hai đặt cur=1, gán head và pos, đi con nặng trước rồi mới đi các con nhẹ theo ID.",
      "[CLICK 1] Điền chuỗi 1,2,4,7. [CLICK 2] Điền 8. [CLICK 3] Điền 3,6,9. [CLICK 4] Điền 10. [CLICK 5] Điền 5. Cùng chuỗi giữ nét/màu từ cây xuống mảng.",
      "Không dùng ví dụ HLD bổ sung 0-based của Cây A ở cuối DOCX: phần chính dùng Cây B và pos 1-based."
    ]
  },
  {
    "title": "Chạy tay từ đỉnh 8 đến đỉnh 10",
    "label": "CÂY B · MAX TẢI TẠI ĐỈNH",
    "time": 55,
    "notes": [
      "Bộ giá trị theo DOCX trên đường 8–4–2–1–3–6–10: 6,3,7,4,5,8,10. Các đỉnh 5,7,9 chưa được gán trong DOCX, đánh dấu * là mẫu.",
      "[CLICK 1] Head 8 và 10 cùng sâu 3, lấy phía u: [5,5], max=6; u→4. [CLICK 2] Lấy phía v: [9,9], max=10; v→6. [CLICK 3] Lấy [6,7], PHẢI gồm cả 3 và 6, max đoạn=8; v→1. [CLICK 4] Cùng chuỗi, lấy [1,3], max đoạn=7. Tổng max=10.",
      "Mở demo cập nhật value[10]=1, chạy lại: max(6,1,8,7)=8. Đoạn lấy không đổi, dữ liệu và max thay đổi."
    ]
  },
  {
    "title": "Mã giả truy vấn và cập nhật",
    "label": "HLD + SEGMENT TREE",
    "time": 30,
    "notes": [
      "Mã giả đã hiệu chỉnh. cur=1 đặt trước DFS thứ hai; pos[u]=cur rồi tăng cur. Dựng Segment Tree từ a[pos[u]]=value[u].",
      "[CLICK 1] Chọn head sâu hơn. [CLICK 2] Hỏi đoạn từ head tới đỉnh. [CLICK 3] Nhảy lên cha của head, không phải cha của đỉnh hiện tại.",
      "Đổi chỗ u/v chỉ là cách chuẩn hóa hai phía; kết quả max giao hoán. Hòa độ sâu ở demo ưu tiên phía u như Slide 19. Khi cùng chuỗi, phải gồm cả đỉnh nông hơn (LCA), vì đang hỏi giá trị tại đỉnh."
    ]
  },
  {
    "title": "Phân tích độ phức tạp của HLD",
    "label": "CHI PHÍ TRUY VẤN ĐƯỜNG ĐI",
    "time": 20,
    "notes": [
      "Hai DFS tuyến tính và dựng Segment Tree O(n); tổng bộ nhớ O(n). Cập nhật chỉ một vị trí pos[s] nên O(log n).",
      "Mỗi vòng xử lý một chuỗi rồi qua một cạnh nhẹ. Có O(log n) đoạn và mỗi đoạn range max O(log n). Nếu chỉ tìm LCA, bỏ range max nên O(log n). HLD không phải phiên bản LCA nhanh hơn Sparse Table.",
      "Dùng hình đường 8–10 để nhắc lại các đoạn ở Slide 19. Mỗi đoạn cần một range query, đây là nguồn của tích hai logarit; trang này không có nhịp bấm riêng."
    ]
  },
  {
    "title": "Benchmark thuật toán LCA và truy vấn đường đi",
    "label": "KẾT QUẢ ĐO THỰC TẾ · NODE.JS",
    "time": 180,
    "notes": [
      "Đã chạy benchmark.cjs trên máy, mỗi cấu hình khởi động một lượt rồi đo ba lượt; bảng hiển thị trung vị, đơn vị ms. Dùng bộ chọn để xem cả sáu cấu hình.",
      "Nhóm LCA dùng cùng 10.000 cặp u/v cho bốn thuật toán. Cây có 10.000 hoặc 100.000 đỉnh, gồm cây dây, cân bằng và ngẫu nhiên. Build không gồm tạo input và parent/depth dùng chung; Euler build có tính cả tạo Euler Tour. Không đo bộ nhớ.",
      "Nhóm path max dùng cùng 2.000 cập nhật và 8.000 truy vấn, gồm giá trị âm, đối chiếu mọi đáp án với duyệt trực tiếp. Hai bảng đo tác vụ khác nhau. Lõi đo dùng typed array và DFS lặp để chạy cây lớn, không đo giao diện hoạt họa. Số liệu phụ thuộc Node.js và máy; xem results.json để biết min/max từng lượt."
    ]
  },
  {
    "title": "Chọn thuật toán theo yêu cầu bài toán",
    "label": "TỔNG KẾT",
    "time": 60,
    "notes": [
      "Nếu chỉ ít truy vấn, duyệt cha có thể đủ và dễ cài. Binary Lifting phù hợp khi cần thêm thao tác nhảy tổ tiên hoặc tổng hợp dữ liệu tĩnh. Euler + RMQ khai thác dữ liệu tĩnh để trả LCA rất nhanh. HLD phục vụ truy vấn dữ liệu có cập nhật.",
      "Cảm ơn lớp. Khi hỏi: LCA có phụ thuộc gốc? Có. Euler RMQ trên depth, không phải ID. HLD có bắt buộc Segment Tree không? Không; chọn cấu trúc theo phép tổng hợp, hoặc chỉ dùng head để tìm LCA.",
      "Đọc thêm (các link này cần mạng): https://cp-algorithms.com/graph/lca_binary_lifting.html ; https://cp-algorithms.com/graph/lca.html ; https://cp-algorithms.com/graph/hld.html"
    ]
  }
];
SLIDE_CONTENT[4].notes = [
  'Parent Array là mảng lưu cha trực tiếp: parent[u] là cha của u; ví dụ parent[8]=5 và parent[5]=2. Gốc không có cha; khi nhảy có thể quy ước gốc tự trỏ về chính nó. DFS đã có parent và depth. Pha 1 chỉ nâng đỉnh sâu hơn, pha 2 nâng cả hai tới khi gặp nhau. Truy vấn O(h), xấu nhất O(n).',
  '[CLICK 1] Vì depth[8]=3 > depth[7]=2, chỉ nâng u từ 8 lên 5. [CLICK 2] Cùng depth: (5,7) lên (2,3). [CLICK 3] Hai node gặp tại 1, trả LCA=1.',
  'Đi từng cạnh làm chậm trên cây dây. Ta có thể chuẩn bị những bước nhảy dài hơn không?'
];
SLIDE_CONTENT[6].notes = [
  'up[u][k] là tổ tiên cách u đúng 2^k cạnh. Gốc tự trỏ về gốc. Xét up[8][1], hai lần đi một cạnh trên Cây A.',
  '[CLICK 1] Tô up[8][0]=5 và cạnh 8→5. [CLICK 2] Tô up[5][0]=2 và cạnh 5→2. [CLICK 3] Điền ô đích up[8][1]=2.',
  'Công thức ghép: up[u][k]=up[up[u][k−1]][k−1]. Có O(log n) mức, n đỉnh mỗi mức, mỗi ô tính O(1).'
];
SLIDE_CONTENT[7].notes = [
  'Hai pha: cân bằng depth rồi xét k giảm dần. Những mức vượt chiều cao đều cùng trỏ gốc, nên ví dụ chỉ cần k=1 và k=0.',
  '[CLICK 1] Chỉ u đi 8→5. [CLICK 2] k=1: cả hai đích thử là 1, giữ nguyên (5,7). [CLICK 3] k=0: đích thử 2 và 3 khác nhau, chấp nhận bước nhảy nhưng chưa chuyển nhãn. [CLICK 4] Chuyển u/v tới (2,3). [CLICK 5] Làm nổi hai cạnh tới cha chung 1, trả LCA=1.',
  'Đích thử có viền đứt và nhãn; u/v chỉ di chuyển ở bước được chấp nhận. Đổi u/v ngay trên cây để thử truy vấn khác. Từng bước chạy ví dụ; Đặt lại về bước đầu, Ví dụ gốc khôi phục (8,7). Demo đầy đủ giữ thêm các mức bảng up; Về slide giữ đúng nhịp.'
];
SLIDE_CONTENT[10].notes = [
  'Euler và vị trí cây giữ nguyên như Slide 09. DFS theo ID tăng dần; first[8]=5, first[10]=13, chỉ số 0-based.',
  '[CLICK 1] Khoanh toàn đoạn [5,13]. [CLICK 2] Tô Depth[10]=0, chưa đọc đáp án node. [CLICK 3] Đọc Euler[10]=1 ở cùng cột, kết luận LCA(8,10)=1.',
  'DFS phải qua LCA để đổi nhánh và chưa rời cây con của LCA trước khi gặp điểm cuối. Vì vậy min depth trên đoạn cho đúng LCA. Nếu một đỉnh là tổ tiên của đỉnh kia, lập luận vẫn đúng.',
  'Web demo có DFS đầy đủ, đổi cặp u/v và truy vấn bằng Sparse Table.'
];
SLIDE_CONTENT[19].notes = [
  'Cây B: giá trị của các đỉnh 8,4,2,1,3,6,10 lần lượt 6,3,7,4,5,8,10. Các đỉnh chưa có giá trị trong DOCX dùng mẫu và đánh dấu *. Đây là cùng bộ giá trị tại đỉnh đã giới thiệu ở Slide 12.',
  '[CLICK 1] [5,5], đỉnh 8, max đoạn 6, tích lũy 6. [CLICK 2] [9,9], đỉnh 10, max đoạn 10, tích lũy 10. [CLICK 3] [6,7], đỉnh 3 và 6, max đoạn 8, tích lũy 10. [CLICK 4] [1,3], đỉnh 1,2,4, max đoạn 7, tích lũy 10.',
  'Bước ba dùng [6,7] đã hiệu chỉnh. Bốn đoạn phủ đúng đường 8–4–2–1–3–6–10.',
  'Chạy demo ngay trên trang này. Bấm Giá trị 10→1 rồi Từng bước để ra max=8. Ví dụ gốc khôi phục cả giá trị và cặp (8,10). Demo đầy đủ cho sửa giá trị bất kỳ đỉnh nào; Về slide giữ đúng nhịp.'
];
SLIDE_CONTENT.push({title:'Cảm ơn đã lắng nghe',label:'',time:0,notes:['Cảm ơn thầy và các bạn đã lắng nghe. Nhóm xin nhận câu hỏi và góp ý.']});
