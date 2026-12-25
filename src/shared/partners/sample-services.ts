import { img } from '@/core/assets/image-map'
import { SAMPLE_PARTNERS } from '@/shared/partners/sample'

const iconCleaning = img('PARTNERS_SAMPLE_SERVICE_CLEANING_M')
const iconMomBaby = img('PARTNERS_SAMPLE_SERVICE_MOM_BABY_M')
const iconPlumbing = img('PARTNERS_SAMPLE_SERVICE_PLUMBING_M')
const iconBeauty = img('HOME_FEATURED_SERVICE_2_M')

/** Dịch vụ MẪU của đối tác mẫu (shared/partners/sample). Có dữ liệu thật thì xoá file này. */
const NAMES: Record<string, { icon: string; items: [name: string, price: number][] }> = {
  'sample-1': {
    icon: iconCleaning,
    items: [
      ['Dọn dẹp nhà theo giờ', 180000],
      ['Tổng vệ sinh nhà cửa', 1200000],
      ['Giặt sofa, nệm, rèm', 600000],
      ['Vệ sinh máy lạnh', 250000],
    ],
  },
  'sample-2': {
    icon: iconPlumbing,
    items: [
      ['Sửa ống nước rò rỉ', 200000],
      ['Sửa điện dân dụng', 150000],
      ['Thông tắc bồn cầu', 300000],
      ['Lắp đặt thiết bị vệ sinh', 250000],
    ],
  },
  'sample-3': {
    icon: iconMomBaby,
    items: [
      ['Tắm bé sơ sinh tại nhà', 250000],
      ['Giữ trẻ buổi tối', 150000],
      ['Đón bé tan học', 100000],
      ['Trông trẻ theo giờ', 120000],
    ],
  },
  'sample-4': {
    icon: iconBeauty,
    items: [
      ['Gội sấy tại nhà', 120000],
      ['Trang điểm tại nhà', 500000],
      ['Làm nail tại nhà', 150000],
      ['Làm tóc dự tiệc', 350000],
    ],
  },
}

const META = ['2 giờ · 1 nhân viên', '4 giờ · 3 nhân viên', '2 giờ · 2 nhân viên', '1 giờ · 1 nhân viên']

export type SampleService = { id: string; name: string; price: number; meta: string; rating: number; icon: string }

export const sampleServices = (partnerId: string): SampleService[] => {
  const group = NAMES[partnerId]
  const rating = SAMPLE_PARTNERS.find((p) => p.id === partnerId)?.rating ?? 0
  return (group?.items ?? []).map(([name, price], i) => ({
    id: `${partnerId}-${i}`,
    name,
    price,
    meta: META[i] ?? '',
    rating,
    icon: group?.icon ?? '',
  }))
}

/** Id dịch vụ mẫu dạng "sample-<đối tác>-<thứ tự>". */
export const findSampleService = (id: string) => sampleServices(id.slice(0, id.lastIndexOf('-'))).find((s) => s.id === id)
