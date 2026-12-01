# Prompt tối ưu mini app

Rút ra từ lần chuyển một mini app (React) sang template-shop (Solid). Mỗi prompt dán thẳng vào Claude
trong dự án khác được; thay `<...>` cho đúng dự án. Nên chạy theo thứ tự: đo → giảm dung lượng → khởi động → đo lại.

Kết quả tham khảo (máy ảo 2 nhân, 2 GB, Android 15):

|                     | Trước (React)       | Sau (Solid) |
| ------------------- | ------------------- | ----------- |
| Trang chủ sẵn sàng  | ~39 s, đa số > 60 s | 2–3 s       |
| File tải lúc mở     | 27                  | 5           |
| Luồng chính bị chặn | 65–118 s            | 3–4 s       |
| Bộ nhớ JS           | 20–33 MB            | ~9 MB       |
| Animation khung chờ | ~130                | 24          |

---

## 0. Quy tắc chung (dán đầu mọi prompt)

```text
Ràng buộc:
- Data đang production: không tạo dữ liệu test, không gửi lệnh ghi (đặt hàng, giỏ, lưu, xoá, đăng xuất).
  Khi test chặn request /command/ và /auth. Không lặp lại token, không chép token từ .env.
- Giữ nguyên layout và logic nghiệp vụ; chỉ tối ưu cách tải và cách chạy.
- Mỗi thay đổi phải có số đo trước / sau. Không đoán: đo, sửa, đo lại.
- Commit local theo từng bước, không push.
```

## 1. Đo khởi động cho đúng

```text
Đo thời gian khởi động <app> trên máy Android yếu (máy ảo 2 nhân / 2 GB, `-gpu host`) trong Ejsc Dev
(../homebooking.superapp), dùng tools/perf-bench/device.mjs:
- Build bản production rồi chạy `vite preview --host` (dev server không tính), `adb reverse` cổng.
- Sửa tools/perf-bench/bench.config.json: url của app, `blank` là một file tĩnh CÙNG origin có thật trong dist
  (favicon, file css). Đường dẫn lạ thì preview trả index.html và app chạy trước khi đo.
- `readyText` là chữ của phần tử chứng tỏ màn đầu đã dùng được (ví dụ ô tìm kiếm), không phải màn chờ.
- Đo cả mở lần đầu (pm clear) và mở lại (giữ dữ liệu), ít nhất 3–5 lượt, báo trung vị và min–max.
- Hai bản phải được giả lập SuperApp giống nhau (EjscBridge: khách, tiếng Việt), không để mock-bridge
  riêng của app tự đăng nhập.
Báo bảng: sẵn sàng, FCP, thời gian chạy JS, luồng chính bị chặn, bộ nhớ JS, số animation sau 3 s.
Số liệu lệch bất thường thì chụp màn (adb screencap) ở 10/30/60 s để xem thật sự đang hiện gì.
```

```text
Tách thời gian khởi động <app> bằng tools/perf-bench/breakdown.mjs <url> <url-file-tĩnh> [cold]:
lúc HTML về, DOMContentLoaded, file nào tải lâu nhất, lúc API đầu tiên bắt đầu, FCP, long task, animation nào
đang chạy. Chỉ ra 3 chỗ chặn lớn nhất theo thứ tự và đề xuất cách sửa cho từng chỗ.
```

## 2. Dung lượng gói (zip)

```text
Đo dung lượng gói <app> bằng `pnpm cli:zip` (hoặc `pnpm run zip`), rồi liệt kê:
- 15 file lớn nhất trong dist (raw và gzip), mỗi file thuộc thư viện / màn nào.
- Thư viện nào chỉ dùng một chức năng nhỏ (ví dụ chỉ vẽ mã vạch) → viết lại gọn trong core/utils nếu
  kiểm chứng được kết quả giống hệt thư viện (so trên nhiều đầu vào), còn không thì giữ.
- Ảnh tĩnh nằm trong gói: còn dùng không? Dùng thì chuyển WebP / lấy từ API, không dùng thì bỏ.
- Code sinh (protobuf…) có phần đọc / ghi nhị phân không dùng thì bỏ lúc build bằng plugin, không sửa file sinh.
Mỗi mục báo giảm được bao nhiêu KB. Không tính ảnh trên CDN vào dung lượng gói.
```

## 3. Tách code: màn đầu ít file, phần còn lại tải chậm

```text
Xem cách build <app> chia chunk. Mục tiêu: lúc mở app chỉ tải vài file.
- Thư viện nền (framework, protobuf runtime, core của UI lib) gộp một file `core`.
- Mọi module main.tsx import tĩnh (đi theo đồ thị module, qua barrel thì chỉ theo đúng tên được import)
  gộp vào `boot`. Màn / khối tải chậm (lazy, import()) không được lọt vào đây.
- Cách làm mẫu: template-shop/vite.config.ts (`firstLoadModules` + `codeSplitting.groups`,
  `includeDependenciesRecursively: false`).
Kiểm tra: dist/index.html không modulepreload chunk của màn tải chậm; báo số file và gzip lúc mở trước / sau.
```

## 4. Thứ tự tải lúc khởi động

```text
Rà luồng khởi động <app> từ main.tsx tới khi màn đầu có dữ liệu:
- Có chỗ nào chặn render chờ mạng / IndexedDB / bridge không? Dữ liệu đã lưu thì đọc trước lần vẽ đầu nhưng
  có giới hạn thời gian (ví dụ 400 ms) rồi vẽ luôn; bản mới tải ở nền.
- Giao diện có bị ẩn tới khi tải xong bản dịch không? Nếu có, vẽ ngay bằng bản dịch đã lưu hoặc mặc định.
- Khối nằm ngay màn đầu nhưng tải lazy: gọi `.preload()` ở cấp module và cho API của nó chạy ngay khi code
  về (biến module `let first = load()`, resource lấy lần đầu từ đó), không đợi component mount.
- Tải trước tab khác / màn hay mở chỉ SAU KHI màn đầu có dữ liệu (một signal kiểu `startupSettled`, có hạn
  chót dự phòng ~6 s); tab người dùng bấm vào thì tải ngay.
Vẽ lại dòng thời gian trước / sau: lúc file khởi động xong, lúc API đầu tiên bắt đầu, FCP.
```

## 5. Luồng chính: animation và khung chờ

```text
Đếm animation đang chạy trên màn đầu của <app> sau 3 s (`document.getAnimations().length`) và nhóm theo
class. Khung chờ (skeleton) có shimmer riêng cho từng ô thì gộp thành một hiệu ứng chung hoặc bỏ shimmer
trên máy yếu; animation chỉ dùng transform / opacity; khối ngoài màn hình thì không animate.
Đo lại long task và số animation sau khi sửa.
```

## 6. Khi khởi lại chậm hơn mở lần đầu

```text
<app> mở lại (có cache) chậm hơn mở lần đầu. Tách mốc: lúc phần tử sẵn sàng có trong DOM, lúc khung hình đó
lên màn, long task trong khoảng giữa. Nếu DOM sẵn sàng sớm mà khung hình lên trễ: luồng chính đang bận
(vẽ toàn bộ dữ liệu cache, đọc IndexedDB, đồng bộ nền cùng lúc). Hoãn đồng bộ nền của cache tới sau khi
màn đầu xong, chỉ vẽ phần nhìn thấy trước. Đo lại ≥ 5 lượt vì 3 lượt còn nhiễu.
```

## 7. So sánh cuối

```text
Chạy so sánh cuối <bản cũ> và <bản mới> bằng tools/perf-bench/device.mjs (cả hai trong bench.config.json),
3–5 lượt, mạng ổn định. Trả một bảng gọn: sẵn sàng (lần đầu / mở lại), chạy JS, luồng chính bị chặn,
bộ nhớ, animation, file và gzip lúc mở, dung lượng zip. Ghi rõ: số máy ảo, chưa đo máy thật nếu chưa đo,
lần nào không đạt trong 60 s thì ghi "x/N lần đạt" chứ không bỏ qua.
```

---

## Dùng bộ đo

```bash
cd tools/perf-bench && npm i
node device.mjs bench.config.json 3          # cả các bản trong config, 3 lượt
node device.mjs bench.config.json 5 "v2"     # chỉ bản có tên bắt đầu bằng v2
node breakdown.mjs http://localhost:5101/ http://localhost:5101/assets/<file>.css cold
```

Cần: máy ảo hoặc máy thật qua `adb`, Ejsc Dev đã cài (`homebooking.host`), `adb reverse tcp:<port> tcp:<port>`.
Tên file css có hash đổi sau mỗi lần build: cập nhật `blank` trong config.
