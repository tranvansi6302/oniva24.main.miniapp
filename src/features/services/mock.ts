import { defineMocks, mockError } from 'oniva-kit/http/mock'
import type { PagedDto } from '@/core/http/backend-paged'
import type { ServiceCatalogDto } from '@/shared/catalog/types'
import type { WardDto } from '@/shared/locations/types'
import type { PartnerProfileDto } from '@/shared/partners/types'

const html = (title: string, items: string[]) =>
  `<h3>${title}</h3><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul><p>Giá có thể thay đổi theo khu vực và tình trạng thực tế. Liên hệ để được báo giá chi tiết.</p>`

const root = (Id: number, SerName: string, SerDescription: string): ServiceCatalogDto => ({
  Id,
  ServicePid: 0,
  SerCode: `CAT-${Id}`,
  SerName,
  SerDescription,
  SerContent: '',
  SerIcon: '',
  IsActived: 1,
})

const child = (Id: number, ServicePid: number, SerName: string, SerDescription: string, steps: string[], IsActived = 1): ServiceCatalogDto => ({
  Id,
  ServicePid,
  SerCode: `SER-${Id}`,
  SerName,
  SerDescription,
  SerContent: html('Quy trình thực hiện', steps),
  SerIcon: '',
  IsActived,
  SerCreatedDate: Date.UTC(2026, 0, 1 + (Id % 28)),
})

const CATALOG: ServiceCatalogDto[] = [
  root(1, 'Mẹ & bé', 'Chăm sóc mẹ và bé tại nhà'),
  root(2, 'Vệ sinh nhà cửa', 'Dọn dẹp, vệ sinh định kỳ'),
  root(3, 'Sửa chữa điện nước', 'Sửa điện, nước, thiết bị gia dụng'),
  root(4, 'Giao hàng', 'Giao nhận nhanh nội thành'),
  root(5, 'Chăm sóc người cao tuổi', 'Hỗ trợ sinh hoạt, theo dõi sức khoẻ'),
  root(6, 'Làm đẹp tại nhà', 'Gội đầu, làm móng, chăm sóc da'),
  child(101, 1, 'Tắm bé sơ sinh', 'Tắm và chăm sóc rốn cho bé 0–3 tháng', [
    'Kiểm tra nhiệt độ phòng, nước tắm',
    'Tắm, vệ sinh rốn',
    'Massage nhẹ, mặc đồ cho bé',
  ]),
  child(102, 1, 'Massage bầu', 'Giảm đau lưng, phù chân cho mẹ bầu', ['Tư vấn tình trạng sức khoẻ', 'Massage 60 phút với tinh dầu an toàn']),
  child(103, 1, 'Massage mẹ sau sinh', 'Phục hồi vóc dáng, thư giãn sau sinh', ['Xông thảo dược', 'Massage toàn thân', 'Quấn nóng bụng']),
  child(201, 2, 'Dọn nhà theo giờ', 'Dọn dẹp tổng quát, tối thiểu 2 giờ', ['Quét, lau sàn', 'Lau bụi đồ đạc', 'Vệ sinh bếp và nhà tắm']),
  child(202, 2, 'Vệ sinh máy lạnh', 'Vệ sinh dàn nóng, dàn lạnh', ['Kiểm tra máy', 'Xịt rửa dàn lạnh, dàn nóng', 'Kiểm tra gas']),
  child(203, 2, 'Giặt sofa, nệm', 'Giặt hơi nước, khử mùi', ['Hút bụi', 'Giặt hơi nước nóng', 'Sấy khô']),
  child(204, 2, 'Tổng vệ sinh sau xây dựng', 'Tạm ngưng nhận đơn', ['Khảo sát', 'Vệ sinh'], 0),
  child(301, 3, 'Sửa ống nước', 'Xử lý rò rỉ, tắc nghẽn', ['Kiểm tra đường ống', 'Thay thế, sửa chữa', 'Bảo hành 3 tháng']),
  child(302, 3, 'Sửa điện dân dụng', 'Thay ổ cắm, công tắc, đèn', ['Kiểm tra nguồn điện', 'Sửa chữa, thay thế']),
  child(303, 3, 'Sửa tủ lạnh tại nhà', 'Không lạnh, chảy nước, kêu to', ['Chẩn đoán lỗi', 'Báo giá trước khi sửa']),
  child(401, 4, 'Giao hàng nội thành', 'Nhận và giao trong ngày', ['Nhận hàng tận nơi', 'Giao trong 2–4 giờ']),
  child(402, 4, 'Đi chợ hộ', 'Mua sắm theo danh sách', ['Nhận danh sách', 'Mua và giao tận nhà']),
  child(501, 5, 'Chăm sóc người già theo ca', 'Ca 4 hoặc 8 giờ', ['Hỗ trợ ăn uống, vệ sinh cá nhân', 'Theo dõi huyết áp, nhắc uống thuốc']),
  child(601, 6, 'Gội đầu dưỡng sinh', 'Gội thảo dược, massage cổ vai gáy', ['Gội thảo dược', 'Massage đầu, cổ, vai gáy']),
  child(602, 6, 'Làm móng tại nhà', 'Sơn gel, chăm sóc móng tay chân', ['Cắt da, dũa móng', 'Sơn gel theo mẫu']),
]

const ward = (Id: number, WardPid: number, Name: string, Latitude = 0, Longitude = 0): WardDto => ({
  Id,
  WardPid,
  Name,
  FullName: Name,
  NameEn: Name,
  FullNameEn: Name,
  Latitude,
  Longitude,
})

const WARDS: WardDto[] = [
  ward(1, 0, 'Thành phố Hà Nội', 21.0285, 105.8542),
  ward(28, 0, 'Thành phố Hồ Chí Minh', 10.7769, 106.7009),
  ward(15, 0, 'Thành phố Đà Nẵng', 16.0544, 108.2022),
  ward(11, 0, 'Bắc Ninh', 21.1861, 106.0763),
  ward(12, 0, 'Phú Thọ', 21.3227, 105.4019),
  ward(18, 0, 'Hà Tĩnh', 18.3383, 105.9058),
  ward(34, 0, 'Cà Mau', 9.1769, 105.1524),
  ward(38, 1, 'Phường Ngọc Hà', 21.0384, 105.8282),
  ward(39, 1, 'Phường Ba Đình', 21.0359, 105.8342),
  ward(40, 1, 'Phường Hoàn Kiếm', 21.0287, 105.8524),
  ward(2705, 28, 'Phường Hạnh Thông'),
  ward(2706, 28, 'Phường Bến Thành'),
  ward(2707, 28, 'Phường Sài Gòn'),
  ward(1500, 15, 'Phường Hải Châu'),
  ward(825, 11, 'Phường Chũ'),
  ward(912, 12, 'Xã Hy Cương'),
  ward(1717, 18, 'Phường Thành Sen'),
  ward(3331, 34, 'Phường Bạc Liêu'),
]

/** Đối tác giả kèm các danh mục gốc họ nhận làm (chỉ để lọc). */
type MockPartner = PartnerProfileDto & { categories: number[] }

const partner = (
  Id: number,
  FullName: string,
  WardId: number,
  Rating: number,
  BookingCount: number,
  PartnerReceiveRadiusKm: number,
  categories: number[],
): MockPartner => {
  const w = WARDS.find((x) => x.Id === WardId)
  const p = WARDS.find((x) => x.Id === w?.WardPid)
  return {
    Id,
    FullName,
    Avatar: '',
    PartnerStatus: 1,
    PartnerIsAvailable: 1,
    PartnerCode: `PARTNER-${String(Id).padStart(5, '0')}`,
    WardId,
    WebsiteLocalizationWard: w
      ? { Id: w.Id, Name: w.Name, FullName: w.FullName, WardPid: w.WardPid, ParentWard: p ? { Id: p.Id, Name: p.Name, FullName: p.FullName } : null }
      : null,
    SerCount: categories.length + 1,
    Rating,
    BookingCount,
    PartnerReceiveRadiusKm,
    categories,
  }
}

const PARTNERS: MockPartner[] = [
  partner(59, 'Huỳnh Chí Bảo', 38, 4.7, 81, 5, [1, 2]),
  partner(60, 'Nguyễn Thái Bài', 912, 4.8, 76, 0, [3]),
  partner(4, 'Trần Thị Si', 3331, 4.9, 74, 3, [1, 6]),
  partner(17, 'Nguyễn Văn Hạnh', 2705, 4.8, 55, 2, [2, 3]),
  partner(23, 'Lê Minh Châu', 1717, 4.8, 50, 0, [5]),
  partner(58, 'Phạm Thu Hà', 39, 5, 43, 4.5, [1, 5, 6]),
  partner(20, 'Trần Hoàng Nam', 825, 4.7, 40, 1.5, [4]),
  partner(61, 'Võ Thị Mai', 2706, 4.6, 32, 8, [2, 4]),
  partner(62, 'Đặng Quốc Huy', 1500, 4.5, 21, 6, [3, 4]),
  partner(63, 'Bùi Ngọc Ánh', 40, 4.9, 18, 2.5, [1, 2, 6]),
  { ...partner(64, 'Đối tác chờ duyệt', 40, 0, 0, 1, [2]), PartnerStatus: 0 },
]

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')

const num = (q: URLSearchParams, key: string) => {
  const v = q.get(key)
  return v === null || v === '' ? undefined : Number(v)
}

const paged = <T>(items: T[], q: URLSearchParams): PagedDto<T> => {
  const PageNumber = num(q, 'pageNumber') ?? 1
  const PageSize = num(q, 'pageSize') ?? 20
  return {
    Items: items.slice((PageNumber - 1) * PageSize, PageNumber * PageSize),
    PageNumber,
    PageSize,
    TotalItems: items.length,
    TotalPages: Math.ceil(items.length / PageSize),
  }
}

const toPartnerDto = (p: MockPartner): PartnerProfileDto => {
  const { categories: _categories, ...dto } = p
  return dto
}

export default defineMocks((m) => {
  m.get('/booking/BookingCatalogService', ({ query }) => {
    const search = fold(query.get('search')?.trim() ?? '')
    const pid = num(query, 'servPid')
    const onlyChildren = query.get('isOnlyChildren') === 'true'
    const items = CATALOG.filter(
      (x) =>
        (pid === undefined || (x.ServicePid ?? 0) === pid) &&
        (!onlyChildren || !!x.ServicePid) &&
        (!search || fold(`${x.SerName} ${x.SerDescription}`).includes(search)),
    )
    return paged(items, query)
  })
  m.get('/booking/BookingCatalogService/:id', ({ params }) => CATALOG.find((x) => String(x.Id) === params.id) ?? mockError(404, 'Không tìm thấy dịch vụ'))

  m.get('/common/WebsiteLocalizationWard', ({ query }) => {
    const pid = num(query, 'wardPid') ?? 0
    const search = fold(query.get('search')?.trim() ?? '')
    return paged(
      WARDS.filter((x) => (x.WardPid ?? 0) === pid && (!search || fold(x.Name ?? '').includes(search))),
      query,
    )
  })
  m.get('/common/WebsiteLocalizationWard/:id', ({ params }) => WARDS.find((x) => String(x.Id) === params.id) ?? mockError(404, 'Không tìm thấy địa giới'))

  m.get('/account/PartnerProfiles/ByServiceCategory', ({ query }) => {
    const servicePid = num(query, 'servicePid')
    const wardPid = num(query, 'wardPid')
    const wardId = num(query, 'wardId')
    const serName = fold(query.get('serName')?.trim() ?? '')
    const descending = query.get('isDescending') !== 'false'
    const items = PARTNERS.filter((p) => {
      if (servicePid !== undefined && !p.categories.includes(servicePid)) return false
      if (wardPid !== undefined && p.WebsiteLocalizationWard?.WardPid !== wardPid) return false
      if (wardId !== undefined && p.WardId !== wardId) return false
      if (!serName) return true
      return CATALOG.some((s) => p.categories.includes(s.ServicePid ?? 0) && fold(s.SerName ?? '').includes(serName))
    }).sort((a, b) => ((a.PartnerReceiveRadiusKm ?? 0) - (b.PartnerReceiveRadiusKm ?? 0)) * (descending ? -1 : 1))
    return paged(items.map(toPartnerDto), query)
  })
  m.get('/account/PartnerProfiles/Top', ({ query }) => {
    const top = num(query, 'topN') ?? 8
    return PARTNERS.filter((p) => p.PartnerStatus === 1)
      .sort((a, b) => (b.BookingCount ?? 0) - (a.BookingCount ?? 0))
      .slice(0, top)
      .map(toPartnerDto)
  })
})
