# Sena Manage - Hệ Thống Quản Lý Nợ & Thanh Toán QR

Hệ thống quản lý nợ và thanh toán QR code hiện đại, được xây dựng với Next.js 16, TypeScript, và shadcn/ui. Hệ thống hỗ trợ quản lý khách hàng, theo dõi nợ, tạo mã QR thanh toán, và có hệ thống audit log chi tiết để đảm bảo tính minh bạch và bảo mật.

## ✨ Tính Năng

### 1. Trang Đăng Nhập Khách Hàng (`/login`)

- Form nhập mã nhận dạng để xác thực
- Validate mã khách hàng từ database (Zustand store)
- Thông báo lỗi khi mã không tồn tại
- Responsive, tối ưu cho mobile
- UI hiện đại với gradient background
- Link đến trang đăng nhập admin

### 2. Trang Quản Lý Nợ Khách Hàng (`/customer/[code]`)

- Hiển thị thông tin khách hàng (tên, mã, số dư nợ)
- Trạng thái thanh toán với badge màu sắc
- Input số tiền thanh toán với preset amounts (100k, 500k, 1M, 2M, 5M)
- Tạo mã QR thanh toán động
- **Nút mô phỏng thanh toán:**
  - Simulate Payment Success: Cập nhật số nợ, trạng thái, và lịch sử
  - Simulate Payment Fail: Hiển thị thông báo lỗi (không cập nhật dữ liệu)
- Hướng dẫn sử dụng QR code trên mobile
- Copy nội dung chuyển khoản
- Lịch sử giao dịch chi tiết
- **Nút "Xem Log"**: Xem tất cả log liên quan đến khách hàng

### 3. Trang Tạo & Hiển Thị Mã QR Thanh Toán

- Tích hợp trong trang quản lý nợ
- QR code được tạo động với thông tin thanh toán
- Hiển thị số tiền và nội dung chuyển khoản
- Hướng dẫn sử dụng trên mobile
- Cảnh báo nhập đúng số tiền và nội dung
- Nút mô phỏng thanh toán để test tính năng

### 4. Trang Quản Trị Admin (`/admin`)

#### Đăng Nhập Admin (`/admin/login`)

- Tài khoản mặc định: `admin` / `admin`
- Bảo mật với state management
- Giữ trạng thái đăng nhập sau khi F5

#### Dashboard Tổng Quan

- **4 thẻ thống kê:**
  - Tổng số khách hàng
  - Tổng nợ hiện tại
  - Số khách đã thanh toán
  - Số khách còn nợ

#### Charts Trực Quan

- **Pie Chart**: Phân bố trạng thái khách hàng (đã thanh toán / một phần / chưa thanh toán)
- **Bar Chart**: Top 5 khách hàng nợ nhiều nhất
- **Line Chart**: Lịch sử thanh toán 7 ngày gần nhất
- **Area Chart**: Xu hướng tổng nợ theo thời gian

#### Quản Lý Khách Hàng

- **Thêm khách hàng mới:**
  - Tự động tạo mã khách hàng tăng dần (KH001, KH002, ...)
  - Hoặc nhập mã thủ công
  - Nhập tên và số nợ ban đầu
- **Cập nhật số nợ:**
  - Sửa số nợ của khách hàng
  - Tự động cập nhật trạng thái
- **Xóa khách hàng:**
  - Chỉ cho phép xóa khi đã thanh toán đủ (debt = 0)
- **Tìm kiếm khách hàng:**
  - Tìm theo mã hoặc tên
- **Xem Log từng khách hàng:**
  - Nút "Xem Log" trong mỗi dòng bảng
  - Hiển thị tất cả log liên quan đến khách hàng đó

#### Nhật Ký Hoạt Động (Audit Log)

- Hiển thị 10 log gần nhất mặc định
- **Nút "Xem Thêm"**: Load thêm 10 log mỗi lần
- Thông tin chi tiết:
  - Thời gian (định dạng VN)
  - Hành động (Thêm KH, Cập nhật nợ, Xóa KH, Thanh toán, Đăng nhập/Đăng xuất)
  - Mã và tên khách hàng
  - Người thực hiện
  - Chi tiết hành động
  - Số tiền (nếu có)

#### Hệ Thống Audit Log Chi Tiết

- **Tự động ghi log cho mọi thao tác:**
  - Thêm khách hàng: Log với số nợ ban đầu
  - Cập nhật nợ: Log với giá trị cũ → mới, số tiền thay đổi
  - Xóa khách hàng: Log hành động xóa
  - Thanh toán: Log với số tiền thanh toán, số nợ còn lại
  - Đăng nhập/Đăng xuất: Log hoạt động admin
- **Mục đích bảo mật:**
  - Theo dõi mọi thay đổi trong hệ thống
  - Phát hiện thay đổi bất thường
  - Quản lý chặt chẽ, tránh hacker thay đổi số dư nợ

### 5. Hệ Thống Notification/Feedback

- Toast notifications với react-hot-toast
- Thông báo thành công/lỗi
- Real-time feedback cho mọi thao tác
- Styled với theme của ứng dụng
- Position: top-center

## 🛠️ Công Nghệ Sử Dụng

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui (New York style)
- **State Management**: Zustand với persist middleware
- **Charts**: Recharts
- **Icons**: Lucide React
- **QR Code**: qrcode.react
- **Notifications**: react-hot-toast

## 📁 Cấu Trúc Dự Án

```
app/
├── page.tsx              # Trang chủ (redirect to login)
├── layout.tsx            # Root layout với Toaster
├── login/
│   └── page.tsx          # Trang đăng nhập khách hàng
├── customer/
│   └── [code]/
│       └── page.tsx      # Trang quản lý nợ khách hàng
└── admin/
    ├── login/
    │   └── page.tsx      # Trang đăng nhập admin
    └── page.tsx          # Trang quản trị

components/
├── ui/                   # shadcn/ui components
│   ├── button.tsx
│   ├── card.tsx
│   ├── input.tsx
│   ├── dialog.tsx
│   ├── table.tsx
│   ├── badge.tsx
│   ├── label.tsx
│   └── form.tsx
└── toaster.tsx           # Toast notification component

lib/
└── store.ts              # Zustand store với persist
```

## 🚀 Cài Đặt & Chạy

1. **Clone repository:**

```bash
git clone <repository-url>
cd sena-manage
```

2. **Cài đặt dependencies:**

```bash
npm install
```

3. **Chạy development server:**

```bash
npm run dev
```

4. **Mở trình duyệt:**

```
http://localhost:3000
```

5. **Build production:**

```bash
npm run build
npm start
```

## 🎨 UI/UX Features

- ✅ Responsive design (mobile-first)
- ✅ Modern gradient backgrounds
- ✅ Dark mode support
- ✅ Smooth animations
- ✅ Accessible components
- ✅ Banking/financial app style
- ✅ Clear visual hierarchy
- ✅ Intuitive navigation
- ✅ Interactive charts với Recharts
- ✅ Real-time data updates

## 📱 Các Trang

- `/` - Trang chủ (redirect to `/login`)
- `/login` - Đăng nhập khách hàng
- `/customer/[code]` - Quản lý nợ khách hàng (ví dụ: `/customer/KH001`)
- `/admin/login` - Đăng nhập admin
- `/admin` - Quản trị hệ thống

## 🔐 Đăng Nhập

### Khách Hàng

- Nhập mã khách hàng (ví dụ: `KH001`)
- Mã phải tồn tại trong hệ thống

### Admin

- Tài khoản: `admin`
- Mật khẩu: `admin`
- Trạng thái đăng nhập được lưu trong localStorage

## 💾 Lưu Trữ Dữ Liệu

- Sử dụng **Zustand với persist middleware**
- Dữ liệu được lưu trong **localStorage**
- **Không mất dữ liệu khi F5** hoặc refresh trang
- Bao gồm:
  - Danh sách khách hàng
  - Lịch sử giao dịch
  - Audit logs
  - Trạng thái đăng nhập admin

## 📊 Tính Năng Charts

### 1. Pie Chart - Phân Bố Trạng Thái

- Hiển thị tỷ lệ khách hàng theo trạng thái thanh toán
- Màu sắc phân biệt: Xanh (đã thanh toán), Vàng (một phần), Đỏ (chưa thanh toán)

### 2. Bar Chart - Top 5 Nợ Nhiều Nhất

- Hiển thị 5 khách hàng có số nợ cao nhất
- Gradient màu đỏ (đậm nhất = nợ cao nhất)

### 3. Line Chart - Lịch Sử Thanh Toán

- 2 đường: Số tiền thanh toán và số lượng giao dịch
- Hiển thị 7 ngày gần nhất

### 4. Area Chart - Xu Hướng Tổng Nợ

- Biến động tổng nợ theo thời gian
- Dựa trên audit logs

## 🔍 Hệ Thống Audit Log

### Tính Năng

- **Tự động ghi log** cho mọi thao tác trong hệ thống
- **Xem log hệ thống**: Tất cả log trong trang admin
- **Xem log khách hàng**: Log riêng của từng khách hàng
- **Chi tiết log**:
  - Thời gian chính xác
  - Hành động (Thêm, Cập nhật, Xóa, Thanh toán)
  - Giá trị cũ → mới (cho cập nhật nợ)
  - Số tiền (cho thanh toán)
  - Người thực hiện

### Mục Đích Bảo Mật

- Theo dõi mọi thay đổi trong hệ thống
- Phát hiện thay đổi bất thường
- Quản lý chặt chẽ, tránh hacker thay đổi số dư nợ
- Audit trail đầy đủ cho mọi giao dịch

## 🎯 Giai Đoạn 1 - Đã Hoàn Thành

✅ Đăng nhập khách hàng với validate mã  
✅ Đăng nhập admin (admin/admin)  
✅ Quản lý khách hàng (thêm, sửa, xóa)  
✅ Tự động tạo mã khách hàng tăng dần  
✅ Tạo mã QR thanh toán  
✅ Mô phỏng thanh toán (success/fail)  
✅ Zustand store với persist  
✅ Hệ thống audit log chi tiết  
✅ Xem log theo từng khách hàng  
✅ Charts trực quan cho admin  
✅ Responsive design  
✅ Dark mode support

## 📝 TODO - Giai Đoạn 2

- [ ] Tích hợp API backend thực tế
- [ ] Cấu hình thông tin ngân hàng thực tế cho QR code
- [ ] Tích hợp email/Zalo notification
- [ ] Real-time payment verification từ ngân hàng
- [ ] Export báo cáo (PDF, Excel)
- [ ] Phân quyền admin đa cấp
- [ ] Backup và restore dữ liệu
- [ ] Tìm kiếm và filter nâng cao
- [ ] Thống kê và báo cáo chi tiết hơn

## 🐛 Known Issues

- Hiện tại sử dụng localStorage, cần migrate sang database khi tích hợp backend
- QR code format cần cấu hình theo chuẩn ngân hàng thực tế
- Chưa có real-time sync giữa các client

## 📄 License

Private project

## 👥 Contributors

- Development: Sena Team

---

**Version**: 1.0.0 (Giai đoạn 1)  
**Last Updated**: 2024
