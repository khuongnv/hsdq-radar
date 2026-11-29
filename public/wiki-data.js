/**
 * Starter dataset for the 7 Wiki modules inherited from dldl-wiki.vercel.app.
 * Easily extendable: add more entries to each array and they render automatically.
 */
window.HSDQ_WIKI_DATA = {
  'soul-masters': {
    title: 'Thư Viện Hồn Sư',
    subtitle: 'Tra cứu thông tin, nhánh Hồn Hoàn, Đệ Thất Hồn Kỹ và 6 vị trí Hồn Cốt của các Hồn Sư.',
    refUrl: 'https://dldl-wiki.vercel.app/soul-masters',
    filters: ['Tất Cả', 'Cường Công', 'Mẫn Công', 'Khống Chế', 'Phụ Trợ', 'Phòng Ngự', 'Ám Khí'],
    items: [
      {
        name: 'SP+ Đường Tam (Hải Thần)',
        rarity: 'SP+',
        role: 'Khống Chế',
        tags: ['Hải Thần Tam Xoa Kích', 'Đệ Thất Hồn Kỹ 50V'],
        desc: 'Khống chế diện rộng kết hợp tăng sát thương toàn đội, mạnh cả PvP lẫn PvE dài hơi.',
      },
      {
        name: 'SP+ Thiên Nhận Tuyết (Thiên Sứ Thần)',
        rarity: 'SP+',
        role: 'Cường Công',
        tags: ['Lục Dực Thiên Sứ', 'Bạo kích đa mục tiêu'],
        desc: 'Chủ lực Cường Công bùng nổ sát thương thần thánh theo tầng hiệu ứng đốt cháy.',
      },
      {
        name: 'SP U Minh Bạch Hổ',
        rarity: 'SP',
        role: 'Mẫn Công',
        tags: ['Võ Hồn Dung Hợp', 'Truy kích liên hoàn'],
        desc: 'Mẫn Công tốc độ cao, dứt điểm mục tiêu yếu và kích hoạt truy kích liên tục.',
      },
      {
        name: 'SP Ninh Vinh Vinh (Cửu Thải Thần Nữ)',
        rarity: 'SP',
        role: 'Phụ Trợ',
        tags: ['Tăng công & kéo lượt', 'Hồi Hồn Lực'],
        desc: 'Phụ Trợ toàn diện bậc nhất: kéo tốc, hồi hồn lực, miễn tử và buff sát thương cuối.',
      },
      {
        name: 'SSR+ Đới Mộc Bạch',
        rarity: 'SSR+',
        role: 'Cường Công',
        tags: ['Tà Mâu Bạch Hổ', 'Phá giáp'],
        desc: 'Cường Công tuyến đầu có khả năng phá giáp, miễn khống chế và phản kích mạnh.',
      },
      {
        name: 'SSR+ Cổ Dung (Cốt Long)',
        rarity: 'SSR+',
        role: 'Phòng Ngự',
        tags: ['Chia sẻ sát thương', 'Khiên toàn đội'],
        desc: 'Phòng Ngự bảo kê chủ lực, gánh sát thương thay đồng đội và tăng chống chịu.',
      },
      {
        name: 'Ám Khí Đường Tam (Bạo Vũ Lê Hoa)',
        rarity: 'SSR+',
        role: 'Ám Khí',
        tags: ['Ám Khí', 'Sát thương chuẩn'],
        desc: 'Chuyên biệt đội hình Ám Khí, gây sát thương đa đoạn xuyên phòng thủ.',
      },
    ],
  },

  'than-thu': {
    title: 'Thần Thú',
    subtitle: 'Tra cứu thông tin, kỹ năng chủ động/bị động và mốc hiệu ứng của các Thần Thú.',
    refUrl: 'https://dldl-wiki.vercel.app/than-thu',
    filters: ['Tất Cả', 'SP+', 'SP', 'SSR+'],
    filterKey: 'rarity',
    items: [
      {
        name: 'Thiên Thanh Ngưu Mãng',
        rarity: 'SP+',
        role: 'Khống Chế / Buff',
        tags: ['Trì hoãn hành động', 'Tăng sát thương kỹ năng'],
        desc: 'Kích hoạt lĩnh vực rừng Tinh Đấu, giảm tốc kẻ địch và khuếch đại sát thương toàn đội.',
      },
      {
        name: 'Thái Thản Cự Viên',
        rarity: 'SP',
        role: 'Cường Công / Khiên',
        tags: ['Trọng lực lĩnh vực', 'Tăng công vật lý'],
        desc: 'Tạo áp chế trọng lực đầu trận, bảo vệ đội hình và tăng mạnh sát thương chí mạng.',
      },
      {
        name: 'Ám Ma Tà Thần Hổ',
        rarity: 'SP',
        role: 'Khống Chế / Debuff',
        tags: ['Hấp thụ hồn lực', 'Phản sát thương'],
        desc: 'Rút hồn lực đối thủ và gây hiệu ứng bất lợi ngẫu nhiên trong PvP.',
      },
      {
        name: 'Thập Thủ Liệt Dương Xà',
        rarity: 'SSR+',
        role: 'Thiêu Đốt',
        tags: ['Sát thương theo % HP', 'PvE Boss'],
        desc: 'Cộng dồn ấn thiêu đốt cực mạnh khi đánh Boss thế giới và phó bản dài.',
      },
    ],
  },

  'hon-hoan-hung-thu': {
    title: 'Hồn Hoàn Hung Thú',
    subtitle: 'Thông tin các loại Hồn Hoàn Hung Thú (Loại thường & Kết hợp) theo từng hệ phái.',
    refUrl: 'https://dldl-wiki.vercel.app/hon-hoan-hung-thu',
    filters: ['Tất Cả', 'Cường/Mẫn', 'Khống Chế', 'Phụ Trợ/Phòng Ngự', 'Kết hợp'],
    items: [
      {
        name: '50V Năm Cửu Tiêu Trấn Thiên Đỉnh',
        rarity: 'Kết hợp',
        role: 'Cường/Mẫn',
        tags: ['Loại kết hợp', 'Khuếch đại sát thương cuối'],
        desc: 'Tăng mạnh sát thương kỹ năng chủ lực khi đạt đủ mốc năm tuổi 25V / 40V / 50V.',
      },
      {
        name: 'Phong Ma • Trấn Thiên Đỉnh',
        rarity: 'Kết hợp',
        role: 'Khống Chế',
        tags: ['Loại kết hợp', 'Tăng tỷ lệ khống chế'],
        desc: 'Tăng chính xác hiệu ứng và cộng thêm sát thương phải chịu lên mục tiêu bị khống chế.',
      },
      {
        name: 'Thiên Sứ Thánh Huyền',
        rarity: 'Loại thường',
        role: 'Phụ Trợ/Phòng Ngự',
        tags: ['Hồi phục & Khiên', 'Giảm sát thương'],
        desc: 'Tăng tốc độ khởi động đầu trận và giảm sát thương chí mạng cho toàn đội.',
      },
      {
        name: 'Băng Bích Đế Hoàng Hạt',
        rarity: 'Loại thường',
        role: 'Cường/Mẫn',
        tags: ['Bạo kích', 'Xuyên giáp'],
        desc: 'Tăng sát thương chí mạng khi tấn công mục tiêu có lượng HP cao.',
      },
    ],
  },

  'nguyen-hon-tam': {
    title: 'Nguyên Hồn Tâm',
    subtitle: 'Thông tin chỉ số và hiệu ứng kích hoạt Nguyên Hồn Tâm theo Phẩm chất & Hệ phái.',
    refUrl: 'https://dldl-wiki.vercel.app/nguyen-hon-tam',
    filters: ['Tất Cả', 'SP', 'SSR+', 'SSR'],
    filterKey: 'rarity',
    items: [
      {
        name: 'Nguyên Hồn Tâm — Hải Thần',
        rarity: 'SP',
        role: 'Khống Chế',
        tags: ['Tăng tốc khởi động', 'Tăng sát thương toàn đội'],
        desc: 'Kích hoạt cộng hưởng hệ Khống Chế, cộng dồn sát thương theo số lần tung kỹ năng.',
      },
      {
        name: 'Nguyên Hồn Tâm — Thiên Sứ',
        rarity: 'SP',
        role: 'Cường Công',
        tags: ['Bạo kích +%', 'Xuyên phòng thủ'],
        desc: 'Tối ưu cho chủ lực Cường Công, bùng nổ sát thương ở lượt 2 trở đi.',
      },
      {
        name: 'Nguyên Hồn Tâm — Cửu Bảo',
        rarity: 'SSR+',
        role: 'Phụ Trợ/Phòng Ngự',
        tags: ['Hồi Hồn Lực', 'Tăng khiên'],
        desc: 'Giúp đội hình xoay tua kỹ năng mượt hơn trong cả PvP và săn Boss.',
      },
      {
        name: 'Nguyên Hồn Tâm — Bạch Hổ',
        rarity: 'SSR',
        role: 'Mẫn Công',
        tags: ['Tốc độ', 'Đánh thường nâng cao'],
        desc: 'Gia tăng sát thương truy kích và hồi phục bản thân cho hệ Mẫn Công.',
      },
    ],
  },

  'dot-cot': {
    title: 'Hệ Thống Đốt Cốt (Nhiên Cốt)',
    subtitle: 'Chi tiết cơ chế mở khóa từ Cấp 1 → 6 và Cấp E theo 4 hệ phái.',
    refUrl: 'https://dldl-wiki.vercel.app/dot-cot',
    filters: ['Khống Chế', 'Cường Công', 'Mẫn Công', 'Phụ Trợ/Phòng Ngự'],
    levels: ['1', '2', '3', '4', '5', '6', 'E'],
    items: [
      {
        name: 'Đốt Cốt Khống Chế — Cấp 1 → 6 & E',
        rarity: 'Cấp 1–E',
        role: 'Khống Chế',
        tags: ['Tăng chính xác hiệu ứng', 'Tăng sát thương đồng đội'],
        desc: 'Mở khóa các mốc đốt cốt giúp tăng thời gian duy trì khống chế và buff sát thương cuối cho toàn đội khi kẻ địch trúng hiệu ứng.',
      },
      {
        name: 'Đốt Cốt Cường Công — Cấp 1 → 6 & E',
        rarity: 'Cấp 1–E',
        role: 'Cường Công',
        tags: ['Bùng nổ PvE', 'Tăng sát thương cuối'],
        desc: 'Tăng mạnh hệ số sát thương kỹ năng chủ động và bỏ qua một phần phòng thủ mục tiêu ở các mốc cao (4, 6, E).',
      },
      {
        name: 'Đốt Cốt Mẫn Công — Cấp 1 → 6 & E',
        rarity: 'Cấp 1–E',
        role: 'Mẫn Công',
        tags: ['Truy kích', 'Tăng tốc độ'],
        desc: 'Tăng tỷ lệ kích hoạt đòn đánh bổ sung và sát thương lên mục tiêu đơn lẻ.',
      },
      {
        name: 'Đốt Cốt Phụ Trợ / Phòng Ngự — Cấp 1 → 6 & E',
        rarity: 'Cấp 1–E',
        role: 'Phụ Trợ/Phòng Ngự',
        tags: ['Giảm sát thương', 'Hồi Hồn Lực'],
        desc: 'Tăng độ dày khiên, khả năng sinh tồn đầu trận và cộng thêm chỉ số cho chủ lực có công cao nhất.',
      },
    ],
  },

  'khac-an-hon-cot': {
    title: 'Khắc Ấn Hồn Cốt',
    subtitle: 'Tổng hợp bộ Khắc Ấn Hồn Cốt và các chỉ số cộng thêm theo từng nhóm hệ phái.',
    refUrl: 'https://dldl-wiki.vercel.app/khac-an-hon-cot',
    filters: ['Tất Cả', 'Cường Công - Mẫn Công', 'Hỗ Trợ - Phòng Ngự', 'Khống Chế', 'Khắc Ấn SP'],
    items: [
      {
        name: 'Bộ Khắc Ấn Phệ Hồn',
        rarity: 'Khắc Ấn SP',
        role: 'Khắc Ấn SP',
        tags: ['Hút máu', 'Tăng sát thương theo lượt'],
        desc: 'Bộ khắc ấn cao cấp chuyên dụng cho chủ lực SP/SP+, vừa tăng sát thương vừa hồi phục.',
      },
      {
        name: 'Bộ Khắc Ấn Thiên Tài',
        rarity: 'SSR+',
        role: 'Cường Công - Mẫn Công',
        tags: ['Tỷ lệ bạo kích', 'Sát thương bạo kích'],
        desc: 'Tối đa hóa sát thương đầu ra cho Cường Công và Mẫn Công trong phó bản Boss.',
      },
      {
        name: 'Bộ Khắc Ấn Huyền Thuẫn',
        rarity: 'SSR+',
        role: 'Hỗ Trợ - Phòng Ngự',
        tags: ['Tạo khiên đầu trận', 'Miễn thương'],
        desc: 'Tăng khả năng chống sốc sát thương cho đội hình ở 2 lượt đầu PvP.',
      },
      {
        name: 'Bộ Khắc Ấn Thánh Dũ',
        rarity: 'SSR+',
        role: 'Khống Chế',
        tags: ['Chính xác hiệu ứng', 'Tốc độ'],
        desc: 'Ưu tiên đi trước và đảm bảo hiệu ứng khống chế trúng mục tiêu.',
      },
    ],
  },

  'hon-dao-khi': {
    title: 'Hồn Đạo Khí',
    subtitle: 'Khám phá các bảo vật Hồn Đạo Khí và các mốc hiệu ứng độc quyền.',
    refUrl: 'https://dldl-wiki.vercel.app/hon-dao-khi',
    filters: ['Tất Cả', 'Tấn Công', 'Phòng Thủ', 'Hỗ Trợ'],
    items: [
      {
        name: 'Hải Thần Tam Xoa Kích (Bảo Vật)',
        rarity: 'Thần Khí',
        role: 'Tấn Công',
        tags: ['Sát thương thần thánh', 'Phá khiên'],
        desc: 'Gây sát thương chuẩn theo tỷ lệ công kích và phá hủy khiên bảo vệ của địch.',
      },
      {
        name: 'Cửu Bảo Lưu Ly Tháp',
        rarity: 'Thần Khí',
        role: 'Hỗ Trợ',
        tags: ['Tăng toàn bộ thuộc tính', 'Hồi phục'],
        desc: 'Cộng dồn buff công kích, tốc độ và hồi phục HP cho toàn bộ đồng đội mỗi lượt.',
      },
      {
        name: 'Bất Động Minh Vương Thuẫn',
        rarity: 'SSR+',
        role: 'Phòng Thủ',
        tags: ['Giảm sát thương chí mạng', 'Phản đòn'],
        desc: 'Giảm mạnh sát thương nhận vào và phản lại một phần sát thương cho kẻ tấn công.',
      },
    ],
  },
};
