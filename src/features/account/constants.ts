/** Nội dung tĩnh của Trung tâm trợ giúp và Chính sách bảo mật (bản tiếng Việt như v1). */

export const HOTLINE = '0338378879'
export const HOTLINE_DISPLAY = '0338378879'
export const SUPPORT_EMAIL = 'admin@oniva24.net'
export const SUPPORT_ADDRESS = '118/2, Long Trì, An Lục Long, Tây Ninh'
export const COMPANY_NAME = 'Công ty TNHH AT Corporation'
export const WEBSITE = 'https://oniva24.net/'

/** Giây chờ trước khi được gửi lại mã OTP. */
export const OTP_RESEND_SECONDS = 60

export type FaqItem = { question: string; answer: string }

export const FAQS: FaqItem[] = [
  {
    question: 'Làm thế nào để đặt lịch dịch vụ tại nhà?',
    answer:
      "Bạn chỉ cần chọn dịch vụ mong muốn từ Trang chủ hoặc Danh mục dịch vụ, chọn thời gian (ngày, khung giờ) phù hợp, nhập thông tin liên hệ và bấm 'Gửi yêu cầu'. Hệ thống hoặc điều phối viên của chúng tôi sẽ liên hệ xác nhận lịch làm việc với bạn sớm nhất có thể.",
  },
  {
    question: 'Tôi có thể thay đổi hoặc hủy lịch hẹn đã đặt không?',
    answer:
      'Hoàn toàn có thể. Quý khách vui lòng liên hệ hotline hỗ trợ trước thời gian hẹn ít nhất 2 giờ để điều phối viên kịp thời sắp xếp lại lịch hẹn mới hoặc ghi nhận yêu cầu huỷ đơn dịch vụ.',
  },
  {
    question: 'Phương thức thanh toán dịch vụ là gì?',
    answer:
      'Hiện tại hệ thống hỗ trợ phương thức thanh toán trực tiếp bằng tiền mặt hoặc chuyển khoản ngân hàng sau khi nhân viên/chuyên viên hoàn thành dịch vụ tại địa chỉ của bạn.',
  },
  {
    question: 'Dịch vụ có bảo hiểm hoặc cam kết chất lượng nào không?',
    answer:
      'Chúng tôi luôn cam kết dịch vụ chuyên nghiệp, tận tâm và đúng chuẩn. Nếu quý khách có điểm nào chưa hài lòng, hãy liên hệ ngay với Trung tâm trợ giúp để được giải quyết nhanh chóng.',
  },
  {
    question: 'Tôi muốn thay đổi địa chỉ đặt lịch thì làm thế nào?',
    answer:
      "Quý khách có thể cập nhật danh sách địa chỉ của mình trong mục 'Tài khoản' -> 'Sổ địa chỉ' hoặc chỉnh sửa thông tin địa chỉ trực tiếp ngay khi thực hiện bước gửi thông tin đặt lịch hẹn dịch vụ.",
  },
]

export type PolicySection = {
  title: string
  paragraphs: string[]
  subsections?: { title: string; body: string }[]
  items?: string[]
  /** Mục "Liên hệ": hiện thông tin đơn vị phát triển. */
  contact?: boolean
}

export const POLICY_UPDATED_AT = '10/12/2026'

export const POLICY_SECTIONS: PolicySection[] = [
  {
    title: '1. Giới thiệu ONIVA24',
    paragraphs: [
      'Tại ONIVA24, chúng tôi cam kết bảo vệ quyền riêng tư của bạn và mang đến trải nghiệm an toàn khi sử dụng nền tảng hệ sinh thái số của chúng tôi.',
      'Chính sách bảo mật này giải thích cách chúng tôi thu thập, sử dụng, chia sẻ và bảo vệ thông tin của bạn trong quá trình sử dụng ứng dụng và các dịch vụ liên quan.',
      'Bằng việc sử dụng ONIVA24, bạn đồng ý với các điều khoản được nêu trong Chính sách bảo mật này.',
    ],
  },
  {
    title: '2. Thông tin chúng tôi thu thập',
    paragraphs: [
      'Chúng tôi thu thập thông tin của bạn nhằm cung cấp, vận hành và nâng cao chất lượng dịch vụ trên ONIVA24. Tùy theo chức năng bạn sử dụng, chúng tôi có thể thu thập các loại thông tin sau:',
    ],
    subsections: [
      {
        title: 'Thông tin tài khoản',
        body: 'Bao gồm họ và tên, số điện thoại, địa chỉ email, thông tin đăng nhập và các thông tin cần thiết để tạo và quản lý tài khoản.',
      },
      {
        title: 'Thông tin liên hệ',
        body: 'Bao gồm địa chỉ sử dụng dịch vụ, địa chỉ liên hệ, người nhận dịch vụ và các thông tin cần thiết để thực hiện đặt lịch.',
      },
      {
        title: 'Dữ liệu kỹ thuật',
        body: 'Bao gồm địa chỉ IP, loại thiết bị, hệ điều hành, phiên bản ứng dụng, thông tin trình duyệt, nhật ký hoạt động và các thông tin kỹ thuật khác nhằm đảm bảo ứng dụng hoạt động ổn định.',
      },
      {
        title: 'Dữ liệu vị trí',
        body: 'Khi được bạn cho phép, ONIVA24 có thể sử dụng vị trí của thiết bị để tìm kiếm dịch vụ phù hợp, xác định khu vực phục vụ hoặc hỗ trợ quá trình đặt lịch.',
      },
      {
        title: 'Hình ảnh và tài liệu',
        body: 'Bao gồm hình ảnh hoặc tệp tin do bạn chủ động cung cấp nhằm phục vụ việc đặt dịch vụ, xác minh thông tin hoặc hỗ trợ giải quyết khiếu nại.',
      },
      {
        title: 'Thông tin thanh toán',
        body: 'Đối với các giao dịch trực tuyến, thông tin thanh toán được xử lý thông qua các đối tác thanh toán đáp ứng các tiêu chuẩn bảo mật hiện hành. ONIVA24 không lưu trữ thông tin thẻ thanh toán nếu không cần thiết.',
      },
    ],
  },
  {
    title: '3. Cách chúng tôi sử dụng thông tin cá nhân',
    paragraphs: ['Chúng tôi sử dụng thông tin của bạn nhằm đảm bảo ONIVA24 hoạt động an toàn, ổn định và mang đến trải nghiệm tốt nhất cho người dùng.'],
    items: [
      'Cung cấp và duy trì dịch vụ: Quản lý tài khoản, tiếp nhận yêu cầu và xử lý việc đặt dịch vụ.',
      'Kết nối người dùng và đối tác: Chia sẻ các thông tin cần thiết để đối tác có thể thực hiện dịch vụ mà bạn yêu cầu.',
      'Hỗ trợ khách hàng: Tiếp nhận phản hồi, giải quyết khiếu nại và hỗ trợ kỹ thuật.',
      'Bảo vệ người dùng: Phát hiện, ngăn chặn các hành vi gian lận, truy cập trái phép hoặc các hoạt động vi phạm chính sách.',
      'Tối ưu hóa trải nghiệm: Phân tích dữ liệu để cải thiện chất lượng sản phẩm, giao diện và hiệu suất của ứng dụng.',
      'Thông báo và chăm sóc khách hàng: Gửi các thông báo liên quan đến tài khoản, lịch hẹn, đơn đặt dịch vụ hoặc các thay đổi quan trọng của hệ thống.',
    ],
  },
  {
    title: '4. Chia sẻ thông tin với bên thứ ba',
    paragraphs: [
      'ONIVA24 không bán hoặc trao đổi thông tin cá nhân của bạn cho bên thứ ba.',
      'Trong một số trường hợp cần thiết, chúng tôi có thể chia sẻ thông tin với:',
    ],
    items: [
      'Đối tác cung cấp dịch vụ: Để thực hiện yêu cầu đặt dịch vụ của bạn.',
      'Đơn vị cung cấp dịch vụ thanh toán: Nhằm xử lý các giao dịch thanh toán trực tuyến.',
      'Đối tác kỹ thuật và hạ tầng: Hỗ trợ lưu trữ dữ liệu, vận hành hệ thống, gửi thông báo hoặc phân tích dữ liệu.',
      'Cơ quan nhà nước có thẩm quyền: Khi có yêu cầu theo quy định của pháp luật hoặc nhằm bảo vệ quyền và lợi ích hợp pháp của các bên.',
    ],
  },
  {
    title: '5. Quyền lợi của bạn',
    paragraphs: ['ONIVA24 tôn trọng và bảo vệ các quyền của người dùng đối với dữ liệu cá nhân. Bạn có quyền:'],
    items: [
      'Truy cập và cập nhật thông tin cá nhân.',
      'Yêu cầu chỉnh sửa hoặc xóa dữ liệu cá nhân theo quy định của pháp luật.',
      'Thu hồi các quyền đã cấp cho ứng dụng thông qua phần Cài đặt của thiết bị.',
      'Từ chối nhận thông báo tiếp thị hoặc các nội dung quảng bá nếu có.',
      'Liên hệ với chúng tôi để được hỗ trợ liên quan đến dữ liệu cá nhân.',
    ],
  },
  {
    title: '6. Bảo mật thông tin',
    paragraphs: ['ONIVA24 áp dụng các biện pháp kỹ thuật và quản lý phù hợp nhằm bảo vệ thông tin cá nhân của người dùng. Các biện pháp bảo mật bao gồm:'],
    items: [
      'Mã hóa dữ liệu trong quá trình truyền tải khi cần thiết.',
      'Kiểm soát quyền truy cập nhằm hạn chế việc truy cập trái phép.',
      'Giám sát và cập nhật hệ thống để phát hiện và xử lý các rủi ro bảo mật.',
      'Sao lưu và khôi phục dữ liệu nhằm đảm bảo tính sẵn sàng của hệ thống.',
    ],
  },
  {
    title: '7. Quyền truy cập của ứng dụng',
    paragraphs: [
      'Để cung cấp đầy đủ các chức năng của ONIVA24, ứng dụng có thể yêu cầu quyền truy cập vào một số tính năng của thiết bị như Camera, Vị trí, Thư viện ảnh, Bộ nhớ, Thông báo hoặc các quyền hệ thống khác tùy theo chức năng mà bạn sử dụng.',
      'Các quyền này chỉ được yêu cầu khi cần thiết và sau khi có sự đồng ý của bạn. Bạn có thể từ chối hoặc thu hồi quyền bất kỳ lúc nào thông qua phần Cài đặt của thiết bị. Việc từ chối một số quyền có thể khiến một số chức năng của ứng dụng hoạt động không đầy đủ.',
    ],
  },
  {
    title: '8. Liên hệ',
    paragraphs: ['Nếu bạn có bất kỳ câu hỏi hoặc yêu cầu nào liên quan đến Chính sách bảo mật, vui lòng liên hệ với chúng tôi:'],
    contact: true,
  },
  {
    title: '9. Thay đổi Chính sách bảo mật',
    paragraphs: [
      'ONIVA24 có thể cập nhật Chính sách bảo mật này theo thời gian nhằm phù hợp với sự thay đổi của công nghệ, quy định pháp luật hoặc hoạt động kinh doanh.',
      'Phiên bản mới nhất sẽ được công bố trên website hoặc trong ứng dụng và có hiệu lực kể từ ngày được cập nhật.',
    ],
  },
]

export const POLICY_THANKS_TITLE = 'Cảm ơn bạn đã tin tưởng và sử dụng ONIVA24.'
export const POLICY_THANKS_BODY =
  'Chúng tôi cam kết bảo vệ quyền riêng tư của bạn và luôn nỗ lực mang đến trải nghiệm sử dụng dịch vụ an toàn, minh bạch và đáng tin cậy.'

/** Ngôn ngữ chọn được ở tab Tài khoản (tên viết bằng chính ngôn ngữ đó). */
export const LANGUAGES = [
  { id: 'vi', nameKey: 'ACCOUNT_LANGUAGE_VI_M' },
  { id: 'en', nameKey: 'ACCOUNT_LANGUAGE_EN_M' },
] as const
