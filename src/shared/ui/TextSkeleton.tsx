import { For } from 'solid-js'
import Skeleton from './Skeleton'
import './TextSkeleton.css'

const LINES = ['100%', '92%', '100%', '80%', '100%', '66%']

/** Khung chờ cho nội dung văn bản dài (màn chi tiết). */
export default function TextSkeleton(p: { blocks?: number }) {
  return (
    <div class="ui-text-skel">
      <For each={Array.from({ length: p.blocks ?? 2 })}>
        {() => (
          <>
            <Skeleton width="50%" height="18px" />
            <For each={LINES}>{(w) => <Skeleton width={w} height="12px" />}</For>
          </>
        )}
      </For>
    </div>
  )
}
