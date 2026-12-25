import { img } from '@/core/assets/image-map'
import { defineMocks, mockError } from 'oniva-kit/http/mock'
import type { NewsCategoryDto, NewsPostDto } from '@/shared/news/types'

const insight1 = img('NEWS_MOCK_COVER_1_M')
const insight2 = img('NEWS_MOCK_COVER_2_M')
const insight3 = img('NEWS_MOCK_COVER_3_M')

const CATEGORIES: NewsCategoryDto[] = [
  { Id: 1, CateName: 'Mẹ và bé', CateSlug: 'me-va-be', SortOrder: 1, IsActived: true },
  { Id: 2, CateName: 'Dọn dẹp nhà cửa', CateSlug: 'don-dep-nha-cua', SortOrder: 2, IsActived: true },
  { Id: 3, CateName: 'Mẹo vặt', CateSlug: 'meo-vat', SortOrder: 3, IsActived: true },
  { Id: 4, CateName: 'Khuyến mãi', CateSlug: 'khuyen-mai', SortOrder: 4, IsActived: true },
  { Id: 5, CateName: 'Danh mục ẩn', CateSlug: 'an', SortOrder: 5, IsActived: false },
]

type Section = [heading: string, body: string]
type Seed = { id: number; categoryId: number; title: string; excerpt: string; thumbnail: string; daysAgo: number; sections: Section[] }

const NOW = Math.floor(Date.now() / 1000)
const DAY = 86_400

const SEEDS: Seed[] = [
  {
    id: 12,
    categoryId: 4,
    title: 'Giảm 20% dịch vụ vệ sinh máy lạnh trong tháng này',
    excerpt: 'Ưu đãi dành cho khách hàng đặt lịch lần đầu qua Oniva24, áp dụng tại các quận trung tâm.',
    thumbnail: insight2,
    daysAgo: 0,
    sections: [
      ['Chương trình áp dụng thế nào?', 'Nhập mã VML20 khi đặt lịch vệ sinh máy lạnh để được giảm 20% tổng hoá đơn, tối đa 100.000đ.'],
      ['Thời gian áp dụng', 'Từ nay đến hết cuối tháng. Mỗi tài khoản được dùng một lần, không áp dụng cùng ưu đãi khác.'],
    ],
  },
  {
    id: 11,
    categoryId: 1,
    title: '5 bước tắm cho bé sơ sinh an toàn tại nhà',
    excerpt: 'Tắm đúng cách giúp bé ngủ ngon hơn và tránh được các vấn đề về da. Mẹ cần chuẩn bị gì trước khi tắm?',
    thumbnail: '',
    daysAgo: 1,
    sections: [
      ['1. Chuẩn bị đầy đủ trước khi tắm', 'Nước ấm khoảng 37°C, khăn tắm mềm, quần áo sạch và sữa tắm dịu nhẹ đặt sẵn trong tầm tay.'],
      ['2. Đỡ đầu và cổ bé', 'Luôn dùng một tay đỡ chắc đầu và cổ, tay còn lại nhẹ nhàng rửa từ trên xuống dưới.'],
      ['3. Lau khô và dưỡng ẩm', 'Thấm khô các nếp gấp ở cổ, nách, bẹn rồi thoa kem dưỡng ẩm dành riêng cho trẻ sơ sinh.'],
    ],
  },
  {
    id: 10,
    categoryId: 2,
    title: 'Bí quyết dọn nhà nhanh chóng trong 15 phút',
    excerpt: 'Làm thế nào để dọn dẹp nhà cửa gọn gàng chỉ trong 15 phút? Hãy áp dụng những quy tắc dọn dẹp thông minh dưới đây.',
    thumbnail: insight1,
    daysAgo: 2,
    sections: [
      ['Quy tắc dọn dẹp nhanh', 'Dọn theo thứ tự từ trên xuống dưới, từ trong ra ngoài. Phân loại đồ đạc ngay khi dọn để dễ sắp xếp.'],
      ['Dùng đồng hồ đếm giờ', 'Đặt hẹn giờ 15 phút cho mỗi khu vực, hết giờ là chuyển sang khu vực khác để không bị mệt.'],
    ],
  },
  {
    id: 9,
    categoryId: 3,
    title: '5 mẹo giữ nhà luôn sạch thơm mát mỗi ngày',
    excerpt: 'Để giữ cho ngôi nhà luôn trong lành, thơm mát và sạch sẽ, hãy áp dụng ngay 5 mẹo đơn giản nhưng cực kỳ hiệu quả này.',
    thumbnail: insight3,
    daysAgo: 3,
    sections: [
      ['1. Thông gió tự nhiên', 'Mở cửa sổ vào buổi sáng sớm để không khí trong lành lưu thông và đẩy khí tù đọng ra ngoài.'],
      ['2. Sử dụng vỏ cam, quýt', 'Nấu nước vỏ cam quýt hoặc đặt chúng ở góc phòng giúp hút mùi hôi cực tốt.'],
      ['3. Vệ sinh thảm lau chân', 'Thảm chân là nơi tích tụ nhiều vi khuẩn và mùi hôi nhất, hãy giặt giũ thường xuyên.'],
    ],
  },
  {
    id: 8,
    categoryId: 1,
    title: 'Massage cho mẹ sau sinh: lợi ích và lưu ý',
    excerpt: 'Massage đúng cách giúp mẹ phục hồi cơ thể, giảm đau lưng và cải thiện giấc ngủ sau sinh.',
    thumbnail: '',
    daysAgo: 5,
    sections: [
      ['Khi nào nên bắt đầu?', 'Mẹ sinh thường có thể massage nhẹ sau khoảng 2 tuần; mẹ sinh mổ nên hỏi ý kiến bác sĩ trước.'],
      ['Chọn người làm uy tín', 'Ưu tiên chuyên viên có chứng chỉ chăm sóc mẹ và bé, có đánh giá tốt trên Oniva24.'],
    ],
  },
  {
    id: 7,
    categoryId: 2,
    title: 'Cách vệ sinh máy lạnh tại nhà đơn giản',
    excerpt: 'Vệ sinh máy lạnh định kỳ giúp tiết kiệm điện năng, tăng tuổi thọ máy và bảo vệ sức khoẻ gia đình.',
    thumbnail: insight2,
    daysAgo: 7,
    sections: [
      [
        'Các bước tự vệ sinh máy lạnh',
        'Bước 1: Ngắt nguồn điện. Bước 2: Tháo lưới lọc bụi và rửa dưới vòi nước. Bước 3: Xịt rửa dàn lạnh và lau sạch bụi bẩn.',
      ],
      ['Khi nào nên gọi thợ?', 'Máy chảy nước, có mùi hôi kéo dài hoặc làm lạnh yếu thì nên đặt thợ chuyên nghiệp kiểm tra.'],
    ],
  },
  {
    id: 6,
    categoryId: 1,
    title: 'Thực đơn ăn dặm cho bé 6 tháng tuổi',
    excerpt: 'Gợi ý thực đơn một tuần giúp mẹ không còn lo nghĩ hôm nay bé ăn gì.',
    thumbnail: '',
    daysAgo: 9,
    sections: [
      ['Nguyên tắc ăn dặm', 'Bắt đầu từ bột loãng, mỗi lần chỉ thêm một loại thực phẩm mới và theo dõi phản ứng của bé trong 3 ngày.'],
      ['Gợi ý theo ngày', 'Thứ hai: bột gạo với bí đỏ. Thứ ba: bột gạo với cà rốt. Thứ tư: bột gạo với khoai lang.'],
    ],
  },
  {
    id: 5,
    categoryId: 3,
    title: 'Mẹo khử mùi tủ lạnh bằng nguyên liệu có sẵn',
    excerpt: 'Chỉ với baking soda, cà phê hay chanh, tủ lạnh nhà bạn sẽ không còn mùi khó chịu.',
    thumbnail: insight1,
    daysAgo: 12,
    sections: [
      ['Baking soda', 'Đặt một hộp nhỏ baking soda vào ngăn mát, thay mới sau mỗi 30 ngày.'],
      ['Bã cà phê khô', 'Bã cà phê đã phơi khô đặt trong chén nhỏ cũng hút mùi rất tốt.'],
    ],
  },
  {
    id: 4,
    categoryId: 4,
    title: 'Voucher 50K cho lần đặt dọn dẹp nhà đầu tiên',
    excerpt: 'Chào mừng thành viên mới: nhận ngay voucher 50.000đ khi hoàn tất đặt lịch dọn dẹp đầu tiên.',
    thumbnail: '',
    daysAgo: 15,
    sections: [
      ['Điều kiện nhận', 'Tài khoản mới đăng ký trong vòng 7 ngày, đặt lịch dọn dẹp từ 2 giờ trở lên.'],
      ['Cách sử dụng', 'Voucher tự động hiện ở bước thanh toán, bạn chỉ cần chọn để áp dụng.'],
    ],
  },
  {
    id: 3,
    categoryId: 1,
    title: 'Dấu hiệu bé mọc răng và cách giúp bé bớt khó chịu',
    excerpt: 'Bé quấy khóc, chảy dãi nhiều, thích cắn đồ vật… có thể là dấu hiệu bé sắp mọc răng.',
    thumbnail: insight3,
    daysAgo: 20,
    sections: [
      ['Dấu hiệu thường gặp', 'Nướu sưng đỏ, bé chảy nước dãi, biếng ăn và ngủ không sâu giấc.'],
      ['Giúp bé dễ chịu hơn', 'Dùng gặm nướu sạch đã làm lạnh nhẹ, massage nướu bằng ngón tay sạch.'],
    ],
  },
  {
    id: 2,
    categoryId: 2,
    title: 'Dọn nhà đón Tết: lên kế hoạch theo từng phòng',
    excerpt: 'Chia nhỏ công việc theo từng phòng và từng ngày giúp việc dọn nhà đón Tết nhẹ nhàng hơn.',
    thumbnail: '',
    daysAgo: 25,
    sections: [
      ['Phòng bếp trước tiên', 'Bếp là nơi bám dầu mỡ nhiều nhất, nên dọn đầu tiên để có thời gian xử lý vết bẩn cứng đầu.'],
      ['Phòng khách và phòng ngủ', 'Giặt rèm, ga gối, hút bụi nệm và lau chùi cửa kính cuối cùng để không bị bụi bám lại.'],
    ],
  },
  {
    id: 1,
    categoryId: 3,
    title: 'Mẹo xử lý nhanh vòi nước bị rỉ tại nhà',
    excerpt: 'Trước khi gọi thợ, bạn có thể thử vài cách xử lý tạm thời để tránh lãng phí nước.',
    thumbnail: '',
    daysAgo: 30,
    sections: [
      ['Khoá van tổng', 'Việc đầu tiên là khoá van nước để tránh nước tràn và hư hại đồ đạc xung quanh.'],
      ['Quấn băng keo non', 'Với chỗ rỉ ở ren nối, quấn thêm vài vòng băng keo non rồi siết lại là đủ trong nhiều trường hợp.'],
    ],
  },
]

const toPost = (s: Seed): NewsPostDto => {
  const at = NOW - s.daysAgo * DAY
  return {
    Id: s.id,
    CategoryId: s.categoryId,
    PostTitle: s.title,
    PostSlug: String(s.id),
    PostExcerpt: s.excerpt,
    PostContent: s.sections.map(([h, b]) => `<h2>${h}</h2><p>${b}</p>`).join(''),
    PostThumbnail: s.thumbnail,
    PostStatus: 1,
    PublishedAt: at,
    CreatedDate: at,
    UpdatedDate: at,
    IsActived: true,
    NewsCategory: CATEGORIES.find((c) => c.Id === s.categoryId) ?? null,
  }
}

/** Bài mới nhất trước, như backend. */
const POSTS = SEEDS.map(toPost).sort((a, b) => (b.PublishedAt ?? 0) - (a.PublishedAt ?? 0))

/** Bỏ dấu + chữ thường để tìm không phân biệt dấu. */
const fold = (v: string) =>
  v
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .toLowerCase()

/** Mock tin tức: danh sách (lọc danh mục / từ khoá, phân trang), chi tiết, danh mục. */
export default defineMocks((m) => {
  m.get('/common/NewsPosts', ({ query }) => {
    const categoryId = query.get('categoryId')
    const search = fold(query.get('search')?.trim() ?? '')
    const pageNumber = Math.max(1, Number(query.get('pageNumber')) || 1)
    const pageSize = Math.max(1, Number(query.get('pageSize')) || 10)
    const all = POSTS.filter(
      (x) => (!categoryId || String(x.CategoryId) === categoryId) && (!search || fold(`${x.PostTitle ?? ''} ${x.PostExcerpt ?? ''}`).includes(search)),
    )
    return {
      Items: all.slice((pageNumber - 1) * pageSize, pageNumber * pageSize),
      PageNumber: pageNumber,
      PageSize: pageSize,
      TotalItems: all.length,
      TotalPages: Math.max(1, Math.ceil(all.length / pageSize)),
    }
  })

  m.get('/common/NewsPosts/:id', ({ params }) => POSTS.find((x) => String(x.Id) === params.id) ?? mockError(404, 'Không tìm thấy bài viết'))

  m.get('/common/NewsCategories', () => ({
    Items: CATEGORIES,
    PageNumber: 1,
    PageSize: 100,
    TotalItems: CATEGORIES.length,
    TotalPages: 1,
  }))
})
