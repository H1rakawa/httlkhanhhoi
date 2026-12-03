export type NavLink = { href: string; label: string };
export type NavItem = NavLink & { children?: NavLink[] };

export const navItems: NavItem[] = [
  { href: "/about", label: "Về chúng tôi" },
  {
    href: "/calendar",
    label: "Lịch sinh hoạt",
    children: [
      { href: "/calendar", label: "Sự kiện" },
      { href: "/preachout", label: "Truyền giảng" },
    ],
  },
  { href: "/news", label: "Tin tức" },
  { href: "/library", label: "Thư viện" },
  { href: "/contact", label: "Liên hệ" },
];

/** Danh sách link phẳng (mục có menu con được thay bằng các mục con), dùng ở footer. */
export const navLinks: NavLink[] = navItems.flatMap((item) => item.children ?? [item]);

export const values = [
  {
    icon: "heart",
    title: "Yêu thương",
    body: "Thực hành tình yêu thương không điều kiện, chào đón tất cả mọi người như một gia đình.",
  },
  {
    icon: "hands",
    title: "Phục vụ",
    body: "Tận tâm phục vụ cộng đồng địa phương thông qua các hoạt động thiện nguyện và hỗ trợ thiết thực.",
  },
  {
    icon: "spark",
    title: "Trưởng thành",
    body: "Khuyến khích sự phát triển tâm linh và cá nhân liên tục thông qua học tập và rèn luyện.",
  },
];

export const sermons = [
  {
    category: "Hy Vọng",
    title: "Tìm Thấy Ánh Sáng Trong Bóng Tối",
    pastor: "Mục sư Nguyễn Văn An",
    date: "24 Tháng 5, 2024",
    excerpt:
      "Khám phá cách niềm hy vọng trong Chúa nâng đỡ chúng ta qua những mùa thử thách.",
    image:
      "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=1200&q=85",
  },
  {
    category: "Đức Tin Thực Hành",
    title: "Tình Yêu Thương Trong Hành Động",
    pastor: "Mục sư Trần Thu Hà",
    date: "17 Tháng 5, 2024",
    excerpt:
      "Đức tin được bày tỏ qua những hành động yêu thương thiết thực dành cho cộng đồng.",
    image:
      "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=85",
  },
  {
    category: "Gia Đình",
    title: "Xây Dựng Nền Tảng Gia Đình",
    pastor: "Mục sư Lê Minh",
    date: "10 Tháng 5, 2024",
    excerpt:
      "Những nguyên tắc giúp gia đình cùng lắng nghe, nâng đỡ và trưởng thành trong ân điển.",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=85",
  },
];

export const events = [
  {
    day: "12",
    month: "Tháng 6",
    category: "Âm nhạc",
    title: 'Đêm Nhạc Hội "Ân Điển"',
    location: "Trung tâm Nghệ thuật HTTL. Khánh Hội",
    time: "19:30",
    description: "Đêm thờ phượng và kết nối dành cho mọi lứa tuổi.",
  },
  {
    day: "20",
    month: "Tháng 6",
    category: "Gia đình",
    title: "Hội Thảo Gia Đình Trẻ",
    location: "Phòng Hội thảo 1",
    time: "09:00 - 16:00",
    description: "Cùng học hỏi và xây dựng nền tảng gia đình bền vững.",
  },
];

export const footerGroups = [
  {
    title: "Liên kết nhanh",
    links: ["Lịch sinh hoạt", "Bài giảng", "Tin tức", "Liên hệ"],
  },
  {
    title: "Pháp lý",
    links: ["Chính sách bảo mật", "Điều khoản sử dụng"],
  },
];

export const leaders = [
  {
    name: "Nguyễn Văn A",
    role: "Mục sư Quản nhiệm",
    image: "leader-a",
    photo:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=85",
  },
  {
    name: "Trần Thị B",
    role: "Trưởng ban Phụ nữ",
    image: "leader-b",
    photo:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=85",
  },
  {
    name: "Lê Văn C",
    role: "Mục sư Thanh niên",
    image: "leader-c",
    photo:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=85",
  },
  {
    name: "Phạm Thị D",
    role: "Điều phối Truyền giáo",
    image: "leader-d",
    photo:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=85",
  },
];

export const timeline = [
  {
    year: "2010",
    title: "Khởi đầu khiêm tốn",
    body: "HTTL. Khánh Hội bắt đầu như một nhóm nhỏ 10 người tụ họp tại một phòng khách trong trung tâm thành phố.",
  },
  {
    year: "2015",
    title: "Xây dựng Ngôi nhà chung",
    body: "Hoàn thành việc xây dựng khuôn viên hiện tại, mở rộng các chương trình cộng đồng và giáo dục.",
  },
  {
    year: "2020",
    title: "Chuyển đổi số",
    body: "Ra mắt nền tảng trực tuyến giúp kết nối hàng ngàn người trong giai đoạn giãn cách xã hội.",
  },
  {
    year: "2024",
    title: "Vươn tầm ảnh hưởng",
    body: "Tiếp tục mở rộng các dự án quốc tế và ứng dụng công nghệ trong phục vụ đức tin.",
  },
];
