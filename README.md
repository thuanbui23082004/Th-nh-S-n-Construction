# Landing page Xây dựng Thành Sơn

Triển khai HTML/CSS/JavaScript thuần theo mẫu người dùng cung cấp. Không cần cài dependency.

## Chạy tại máy

```sh
npm run dev
```

Mở http://127.0.0.1:5173. `npm run build` tạo bản tĩnh trong `dist/` để đưa lên hosting.

## Triển khai Vercel

Repo có `vercel.json` để chọn Framework Preset **Other** (`framework: null`), Build Command **`npm run build`** và Output Directory **`dist`**. Root Directory là thư mục chứa `package.json` và `vercel.json` (để trống nếu repo này nằm ngay ở gốc).

Đây là website tĩnh. `app.js` chỉ chạy qua `<script type="module">` trong trình duyệt; `server.mjs` chỉ phục vụ xem trước ở máy phát triển. Không cấu hình hai file này thành Node/Express entrypoint hay rewrite toàn bộ đường dẫn vào function. Cấu hình đó sẽ chạy mã DOM trên server và gây lỗi `ReferenceError: document is not defined` tại `mountPhotos`.

Sau khi đưa bản sửa lên GitHub, triển khai commit mới trên Vercel. Nếu dashboard còn hiện Node/Express, kiểm tra Framework Preset là **Other**, Output Directory là **dist**, rồi redeploy. Không dùng lại deployment cũ vì nó vẫn chứa function bị lỗi. `.vercelignore` loại các thư mục công cụ, file tạm và bản build cũ khỏi nguồn upload; build mới tạo lại `dist`.

## Thiết kế và hình ảnh

- Bố cục: hero, giới thiệu, dịch vụ mở rộng, lợi thế, dự án, quy trình, đánh giá, liên hệ/footer.
- Bảng màu: trắng/xám trung tính làm nền, navy `#0B2545` cho chữ, xanh slate `#11283F` cho khối tối. Theo lựa chọn của người dùng, nút chính dùng nền cam `#F57C00`, chữ và mũi tên trắng. Nút phụ dùng trắng/navy hoặc trong suốt. Font Be Vietnam Pro hỗ trợ tiếng Việt. Toàn bộ token, nút, icon và phần lợi thế được quản lý trong `brand-system.css`, tải sau CSS bố cục.
- Toàn bộ ảnh công trình, dự án, quy trình, chân dung và nền footer đã chuyển sang file ảnh độc lập trong `assets/photos/`; không còn hiển thị vùng cắt từ screenshot. Sáu ảnh công trình được tái dựng bằng ImageGen gần mẫu; các ảnh quy trình và chân dung dùng nguồn Pexels chất lượng cao. Đây là ảnh minh họa, chưa phải hồ sơ công trình/khách hàng thực tế của Thành Sơn.
- Hero dùng `assets/hero-clean-v2.png`, được ImageGen tái dựng từ ảnh hero tham chiếu bằng công cụ tích hợp. Prompt: giữ nguyên công trình, vị trí cần cẩu, bố cục, màu và hướng sáng; xóa chữ, menu, logo, nút, avatar và huy hiệu, phục hồi vùng ảnh bị che; không thêm công trình hay cắt/phóng ảnh. Ảnh đã được tái dựng nên không bảo đảm trùng từng pixel với ảnh gốc. Tỷ lệ hero và vị trí nội dung được căn theo bản tham chiếu trong `reference-match.css`.
- Nội dung chữ và UI là HTML thực, có thể chọn chữ, chỉnh sửa và thao tác. Không đặt toàn bộ screenshot làm giao diện.
- `photo-assets.js` ánh xạ ảnh, `photo-manifest.js` lưu kích thước thật và các bản responsive. WebP quality 92, `srcset`/`sizes`, ưu tiên hero và lazy loading phần dưới; không phóng lớn file nguồn khi tạo biến thể. Kích thước ảnh lớn thực tế: 1.400–2.560px; các ảnh công trình tái dựng: 1.536–1.774px. Logo header dùng vector SVG để không vỡ nét khi tăng kích thước.
- Nguồn ảnh, thông tin tác giả và prompt tái dựng: [assets/photos/SOURCES.md](assets/photos/SOURCES.md). Tạo lại WebP bằng `python scripts/prepare-photos.py` (cần Pillow).
- Mobile: tối ưu 320–430px, menu thu gọn, CTA dễ chạm, dự án một cột, quy trình theo timeline dọc, đánh giá cuộn ngang có nút điều hướng.
- Nhận diện mới: biểu tượng SVG gốc đi kèm wordmark THÀNH SƠN / CONSTRUCTION ở header và footer; bỏ khung vuông quanh logo. Hero dùng phân cấp chữ với cụm “thời gian” màu cam. Cụm avatar/10.000+ đã bỏ, thay bằng ba thông số 10+/120+/95% có chú thích minh họa, chờ số liệu công ty xác nhận.
- Phần lợi thế: desktop dùng phần giới thiệu bên trái, bốn cam kết bên phải; mobile chuyển thành các hàng icon–nội dung có đường phân cách. Tiêu đề dùng khoảng trắng tự nhiên, tránh dính chữ khi ẩn thẻ xuống dòng.
- About Us có CSS riêng trong `about-section.css`: label đường cam + số 01, heading hai sắc độ navy/xám, ảnh công trình, cam kết 01–03, text-link dẫn đến phần năng lực. Thống kê 120+/95%/10+ dùng bố cục mở, không có card nền hay viền bao. Desktop/tablet chia cột; dưới 700px chuyển thành nội dung, ảnh và thống kê một hàng ba cột.
- Services dùng `services-showcase.css` và `services-showcase.js`: trên 900px, danh sách bên trái và khung ảnh cố định bên phải; hover/click/bàn phím chuyển ảnh bằng directional clip-path 800ms, crossfade nhẹ và zoom-out 1100ms. Chỉ ảnh mới nhất được áp dụng khi chọn liên tục; chờ decode trước khi đổi ảnh. Preload ảnh của đúng chế độ khi section ở gần viewport.
- Dưới 901px, Services là accordion một mục mở, CSS Grid 600ms, clip-path từ trên xuống 800ms và zoom-out 1100ms. Mục đóng có `inert` và `aria-hidden`; Arrow/Home/End hỗ trợ bàn phím. Chỉ điều chỉnh cuộn nếu tiêu đề đang chọn bị đẩy ra khỏi màn hình trong lúc đóng mục phía trên; dừng bù vị trí ngay khi có thao tác cuộn/chạm của người dùng. Entrance riêng của Services chỉ chạy một lần cho từng phần tử; reduced motion tắt các chuyển động.
- Construction Process dùng `process-journey.css` và `process-journey.js`: desktop là bốn panel cùng chiều cao, mặc định mở 01, mở rộng bằng flex 650ms; chọn bằng hover, click hoặc Arrow/Home/End. Ảnh reveal theo hướng chọn 800ms, zoom-out 1050ms và mô tả xuất hiện sau 150ms. Không tự chuyển giai đoạn. Mobile dùng timeline dọc, đường cam và giai đoạn active bám theo vị trí cuộn thực tế ở cả hai chiều, không pin hay tự cuộn. Entrance chỉ chạy một lần, có reduced motion và hủy chuyển động đang chạy khi đổi chế độ. Dùng CSS, Web Animations API và IntersectionObserver sẵn có, không thêm thư viện. Ảnh khảo sát và bàn giao được tạo riêng để phản ánh đúng giai đoạn; vẫn là ảnh minh họa.
- `about-motion.js` xử lý mask reveal từng dòng heading, stagger nội dung, line reveal và count-up 1,25 giây khi số liệu đi vào viewport. Có thể chạy lại khi cuộn quay lại, hủy animation khi ra ngoài và áp dụng reduced motion ngay; không thay đổi số liệu hoặc giữ nội dung ở trạng thái ẩn.
- Hiệu ứng cuộn dùng Web Animations API và IntersectionObserver trong `scroll-motion.js`: chạy lại mỗi lần nội dung rời màn hình rồi quay lại, cho cả chiều lên và xuống. Tiêu đề, ảnh, dịch vụ, dự án, quy trình, đánh giá và footer đều có hiệu ứng. Nội dung không bị giữ ở trạng thái ẩn; cuộn nhanh vẫn đọc và tương tác được. Thay đổi tùy chọn reduced motion của hệ điều hành được áp dụng ngay.
- `reviews-experience.js` quản lý hai chế độ đánh giá và cleanup khi đổi breakpoint. Desktop giữ carousel trong `reviews-carousel.js`. Mobile ≤700px dùng `testimonials-cinema.css` / `testimonials-cinema.js`: ba nội dung đánh giá hiện có (không dùng thẻ thông điệp thương hiệu làm đánh giá), chữ navy lớn trên nền trắng, ngoặc kép cam, số thứ tự lớn mờ và khách hàng ngay dưới lời đánh giá. Các slide cùng một ô CSS Grid nên chiều cao luôn theo nội dung dài nhất, hỗ trợ tăng cỡ chữ mà không đổi chiều cao giữa các slide.
- Mobile tải GSAP core 3.15.1 từ `assets/vendor/` khi cần, không phụ thuộc CDN. Một GSAP Timeline đồng bộ exit 230ms/−12px, clip-path + text reveal 800ms/24px, tác giả 600ms trễ 140ms, số trượt dọc và progress tuyến tính. Khoảng đọc tính theo độ dài nội dung, 8–10 giây mỗi lượt, lặp 01→02→03→01 không clone hay dịch cả card. Easing khớp cubic-bezier(.22,1,.36,1).
- Đánh giá mobile chỉ tự chạy khi vào viewport, dừng timeline ngay khi chạm, rời viewport, ẩn tab hoặc dùng bàn phím. Vuốt ngang chuyển slide; cuộn dọc/pinch zoom vẫn native. Sau chạm/vuốt có đủ thời gian đọc lại; Pause giữ đến khi bấm Play. Counter cũng là nút Next, hỗ trợ Arrow/Home/End. Nội dung tự chuyển không thông báo liên tục cho screen reader; chuyển thủ công có status. Reduced motion tắt autoplay và reveal; vẫn chọn được nội dung. Mỗi lựa chọn mới hủy timeline cũ, cleanup gỡ listener/observer/timeline và giao diện mobile.
- Phần dịch vụ dùng cỡ chữ tối thiểu 15–16px cho mô tả desktop, tiêu đề 23–30px, hàng thống nhất số thứ tự–nội dung–nút mở. Mobile có cỡ chữ và vùng chạm riêng.

## Kiểm tra hiệu ứng cuộn

```sh
node --test tests/*.test.mjs
```

Kiểm tra chạy lại sau khi rời viewport, không lặp trong lúc đang xem, dừng hiệu ứng khi bật reduced motion và hủy animation khi cleanup.

## Nội dung cần cập nhật trước khi phát hành

Các chỉ số 120+, 95%, 10+ giữ theo mẫu, có chú thích minh họa; chưa được xác minh cho Thành Sơn. Dự án, đánh giá và thông tin liên hệ cũng là nội dung minh họa. Thay bằng thông tin công ty đã xác nhận trước khi xuất bản.

Form tư vấn có kiểm tra dữ liệu và tải yêu cầu thành file TXT trên thiết bị, **chưa gửi tới công ty**. Cần kết nối backend hoặc nhà cung cấp form và cập nhật thông tin liên hệ thật để tiếp nhận khách hàng. Không giả báo gửi thành công.

Các skill dự án nằm ở `.agents/skills/`.
