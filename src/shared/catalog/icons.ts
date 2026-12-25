import { img } from '@/core/assets/image-map'

const beauty = img('CATALOG_CATEGORY_BEAUTY_M')
const health = img('CATALOG_CATEGORY_HEALTH_M')
const momBaby = img('CATALOG_CATEGORY_MOM_BABY_M')
const elderCare = img('CATALOG_CATEGORY_ELDER_CARE_M')
const cleaning = img('CATALOG_CATEGORY_CLEANING_M')
const technical = img('CATALOG_CATEGORY_TECHNICAL_M')
const pet = img('CATALOG_CATEGORY_PET_M')
const delivery = img('CATALOG_CATEGORY_DELIVERY_M')
const education = img('CATALOG_CATEGORY_EDUCATION_M')
const event = img('CATALOG_CATEGORY_EVENT_M')
const other = img('CATALOG_CATEGORY_OTHER_M')
const homeFix = img('CATALOG_CATEGORY_HOME_FIX_M')
const driver = img('CATALOG_CATEGORY_DRIVER_M')

/** Icon của app cho các danh mục gốc, tra theo `SerCode`. Mã chưa có ở đây thì dùng icon server trả về. */
export const CATEGORY_ICONS: Record<string, string> = {
  BEAUTY_HOME: beauty,
  HLTH_HOME: health,
  MOM_BABY: momBaby,
  ELDER_CARE: elderCare,
  HOME_CLEAN: cleaning,
  TECH_HOME: technical,
  PET_HOME: pet,
  DELIVERY: delivery,
  EDU_HOME: education,
  EVENT_HOME: event,
  HOME_FIX: homeFix,
  DRIVER: driver,
  OTHER_SVC: other,
}
