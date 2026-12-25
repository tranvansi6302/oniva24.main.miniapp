import { isSamplePartner, SAMPLE_PARTNERS } from '@/shared/partners/sample'
import { SAMPLE_REVIEWS } from '@/shared/partners/reviews'
import { sampleServices } from '@/shared/partners/sample-services'
import { getPartnerAllServices, getPartnerDetail } from '@/features/partner/api'
import type { PartnerDetail, PartnerServiceItem } from '@/features/partner/types'

/** Hồ sơ MẪU cho đối tác mẫu (shared/partners/sample): xem giao diện khi chưa có dữ liệu thật. */
const sampleDetail = (id: string): PartnerDetail | null => {
  const p = SAMPLE_PARTNERS.find((x) => x.id === id)
  if (!p) return null
  const services: PartnerServiceItem[] = sampleServices(id).map((s) => ({
    id: s.id,
    serviceId: s.id,
    name: s.name,
    image: '',
    price: s.price,
    rating: s.rating,
    approved: true,
    meta: s.meta,
  }))
  return {
    id,
    name: p.name,
    avatar: p.avatar,
    cover: '',
    rating: p.rating,
    reviewCount: p.reviewCount,
    distance: 0,
    location: p.location,
    receiveRadiusKm: p.receiveRadiusKm,
    biography: 'Đội ngũ được đào tạo bài bản, đến đúng hẹn, báo giá rõ ràng trước khi làm và bảo hành sau dịch vụ.',
    experienceYears: '5',
    servedCount: p.reviewCount * 2,
    workingHours: '8:00 - 20:00',
    services,
    reviews: SAMPLE_REVIEWS,
  }
}

export const loadPartnerDetail = (id: string) => (isSamplePartner(id) ? Promise.resolve(sampleDetail(id)) : getPartnerDetail(id))

export const loadPartnerAllServices = (id: string) => (isSamplePartner(id) ? Promise.resolve(sampleDetail(id)) : getPartnerAllServices(id))
