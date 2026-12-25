import { untrack } from 'solid-js'
import { useStack } from 'oniva-design'
import { routes } from '@/app/routes'

/** Một ô loại món: bấm là mở trang danh sách đã lọc sẵn loại đó (`cat` rỗng = tất cả). */
export default function FoodCategory(p: { label: string; cat: string; image: string }) {
  const stack = useStack()
  const cat = untrack(() => p.cat)
  const link = stack.link(() => routes.foodList(cat))
  return (
    <button type="button" class="food-cat" onPointerDown={link.onPressStart} onClick={link.onClick}>
      <img class="food-cat-art" src={p.image} alt="" draggable={false} />
      <span class="food-cat-name">{p.label}</span>
    </button>
  )
}
