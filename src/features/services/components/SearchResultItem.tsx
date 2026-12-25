import { img } from '@/core/assets/image-map'
import { useStack } from 'oniva-design'
import { prefetchQuery } from 'oniva-kit/cache/query'
import Icon from '@/shared/ui/Icon'
import Img from '@/shared/ui/Img'
import { routes } from '@/app/routes'
import { getServiceCatalog, serviceCatalogKey } from '@/shared/catalog/api'
import type { ServiceSearchResult } from '@/features/services/types'

const defaultService = img('COMMON_SERVICE_DEFAULT_ICON_M')
import '@/features/services/services.css'

/** Một dòng kết quả tìm kiếm: icon, tên, danh mục; bấm mở chi tiết dịch vụ. */
export default function SearchResultItem(p: { item: ServiceSearchResult }) {
  const link = useStack().link(() => routes.serviceDetail(p.item.id))
  const press = () => {
    prefetchQuery(serviceCatalogKey(p.item.id), () => getServiceCatalog(p.item.id))
    link.onPressStart()
  }
  return (
    <button type="button" class="services-result" onPointerDown={press} onClick={link.onClick}>
      <span class="services-result-icon">
        <Img
          src={p.item.icon || defaultService}
          class="services-result-img"
          alt=""
          fallback={<img class="services-result-img" src={defaultService} alt="" draggable={false} />}
        />
      </span>
      <span class="services-result-info">
        <span class="services-result-name">{p.item.name}</span>
        <span class="services-result-category">{p.item.categoryName}</span>
      </span>
      <Icon name="chevron-right" size={16} color="var(--app-placeholder)" />
    </button>
  )
}
