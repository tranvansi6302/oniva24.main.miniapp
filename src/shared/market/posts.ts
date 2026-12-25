import { createEffect, createRoot } from 'solid-js'
import { createStore, produce, unwrap } from 'solid-js/store'
import { img } from '@/core/assets/image-map'
import { session } from '@/core/auth/session'

/** Mạng xã hội chung của hệ sinh thái: bài mẫu và bài tự đăng, tim, bình luận, lưu, ẩn (lưu trên máy, chưa có API). */
export const POST_BACKGROUNDS = ['love', 'party', 'food', 'nature', 'winter', 'sunset', 'brand', 'night', 'honey', 'blush'] as const
export type PostBackground = (typeof POST_BACKGROUNDS)[number]
export type PostComment = {
  id: string
  author: string
  text: string
  time: string
  likes: number
  liked: boolean
  avatar?: string
  /** Trả lời của bình luận nào (chỉ một cấp). */
  parentId?: string
}
export type Post = {
  id: string
  author: string
  time: string
  tag: string
  text: string
  /** Có nền màu: chữ lớn nằm giữa khung màu. */
  bg?: PostBackground
  /** Ảnh đính kèm (đường dẫn hoặc data URL). */
  image?: string
  /** Người đăng (chỉ bài tự đăng): chỉ người đó được xoá. */
  ownerId?: string
  /** Ảnh đại diện của bài do chính người dùng đăng. */
  avatar?: string
  likes: number
  liked: boolean
  saved: boolean
  hidden: boolean
  comments: PostComment[]
}

/** Mọi bài trên bảng tin do chính Oniva24 đăng (tên + ảnh mặc định của app); người dùng chỉ xem / thích / bình luận / lưu. */
export const POST_AUTHOR = 'ONIVA24'

const seed = (p: Pick<Post, 'id' | 'author' | 'time' | 'tag' | 'text' | 'likes'> & Partial<Post>): Post => ({
  liked: false,
  saved: false,
  hidden: false,
  comments: [],
  ...p,
  author: POST_AUTHOR,
  avatar: undefined,
})

const say = (id: string, author: string, time: string, text: string, likes = 0, parentId?: string): PostComment => ({
  id,
  author,
  time,
  text,
  likes,
  liked: false,
  parentId,
})

/** Ảnh của bài mẫu là ảnh minh hoạ tạo bằng AI. */
const SEED: Post[] = [
  seed({
    id: 'p1',
    author: 'Minh Anh',
    time: '35 phút',
    tag: 'Ăn uống',
    text: 'Sáng nay làm tô phở bò nóng hổi, nước ngọt thanh. Cuối tuần mọi người hay ăn gì ở Mỹ Tho?',
    image: img('COMMUNITY_PHOTO_PHO_M'),
    likes: 64,
    comments: [
      say('c1', 'Quốc Huy', '30 phút', 'Hủ tiếu Mỹ Tho chứ còn gì nữa!', 12),
      say('c2', 'Minh Anh', '28 phút', 'Quán nào ngon vậy bạn?', 1, 'c1'),
      say('c3', 'Quốc Huy', '25 phút', 'Quán gần chợ Mỹ Tho, mở từ sáng sớm.', 3, 'c1'),
      say('c4', 'Thu Hà', '10 phút', 'Cơm tấm Sườn Vi Vu cũng ổn lắm nha.', 4),
    ],
  }),
  seed({
    id: 'p2',
    author: 'Homestay Dừa Thì Thầm',
    time: '2 giờ',
    tag: 'Lưu trú',
    text: 'Cuối tuần này vườn còn 2 phòng trống, tặng bữa tối miền Tây cho khách đặt qua Oniva24.',
    image: img('COMMUNITY_PHOTO_HOMESTAY_M'),
    likes: 154,
    comments: [
      say('c1', 'Ngọc Hân', '1 giờ', 'Phòng 4 người giá sao ạ?', 2),
      say('c2', 'Homestay Dừa Thì Thầm', '1 giờ', 'Dạ 350.000đ một đêm nha bạn.', 5, 'c1'),
    ],
  }),
  seed({
    id: 'p3',
    author: 'HTX Đồi Tí Tách',
    time: 'Hôm qua',
    tag: 'Đặc sản OCOP',
    text: 'Mẻ cà phê rang mộc mới ra lò, thơm cả xóm. Ai cần làm quà Tết nhắn HTX nhé.',
    image: img('COMMUNITY_PHOTO_COFFEE_BEANS_M'),
    likes: 86,
    comments: [say('c1', 'Quốc Anh', 'Hôm qua', 'Cho mình đặt 3 gói.', 1)],
  }),
]

const KEY = 'oniva.community.posts.v5'
const load = (): Post[] => {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return structuredClone(SEED)
    // bài mẫu đã lưu trên máy vẫn lấy ảnh hiện tại của app (đường dẫn ảnh đổi theo bản build)
    return (JSON.parse(raw) as Post[]).map((p) => ({ ...p, author: POST_AUTHOR, avatar: undefined, image: SEED.find((s) => s.id === p.id)?.image ?? p.image }))
  } catch {
    return structuredClone(SEED)
  }
}

const [posts, setPosts] = createRoot(() => createStore<Post[]>(load()))
export const communityPosts = posts

/** Tim, lưu, ẩn là của riêng từng tài khoản; khách không có dấu nào. Tim bình luận ghi là `bài/bình luận`. */
type Marks = { liked: string[]; saved: string[]; hidden: string[] }
const MARKS_KEY = 'oniva.community.marks.v1'
let viewer: string | undefined

const readMarks = (): Record<string, Marks> => {
  try {
    return JSON.parse(localStorage.getItem(MARKS_KEY) ?? '{}') as Record<string, Marks>
  } catch {
    return {}
  }
}

/** Đổi người xem (đăng nhập / đăng xuất): thay dấu tim, lưu, ẩn theo tài khoản đó. */
export const setViewer = (userId: string | undefined) => {
  viewer = userId
  const m = (userId ? readMarks()[userId] : undefined) ?? { liked: [], saved: [], hidden: [] }
  setPosts(
    produce((all) => {
      for (const p of all) {
        p.liked = m.liked.includes(p.id)
        p.saved = m.saved.includes(p.id)
        p.hidden = m.hidden.includes(p.id)
        for (const c of p.comments) c.liked = m.liked.includes(`${p.id}/${c.id}`)
      }
    }),
  )
}

const saveMarks = () => {
  if (!viewer) return
  const ids = (on: (p: Post) => boolean) => posts.filter(on).map((p) => p.id)
  const comments = posts.flatMap((p) => p.comments.filter((c) => c.liked).map((c) => `${p.id}/${c.id}`))
  const mine: Marks = { liked: [...ids((p) => p.liked), ...comments], saved: ids((p) => p.saved), hidden: ids((p) => p.hidden) }
  localStorage.setItem(MARKS_KEY, JSON.stringify({ ...readMarks(), [viewer]: mine }))
}

createRoot(() => createEffect(() => setViewer(session()?.user?.id)))

/** Sửa tại chỗ (store) để thẻ bài không bị dựng lại, rồi ghi xuống máy. */
const change = (edit: (all: Post[]) => void) => {
  setPosts(produce(edit))
  try {
    localStorage.setItem(KEY, JSON.stringify(unwrap(posts)))
    saveMarks()
  } catch {
    // máy chặn lưu: bài chỉ giữ trong phiên
  }
}
const patch = (id: string, edit: (p: Post) => void) =>
  change((all) => {
    const post = all.find((p) => p.id === id)
    if (post) edit(post)
  })

export const toggleLike = (id: string) =>
  patch(id, (p) => {
    p.liked = !p.liked
    p.likes += p.liked ? 1 : -1
  })

export const toggleSave = (id: string) => patch(id, (p) => void (p.saved = !p.saved))

export const setHidden = (id: string, hidden: boolean) => patch(id, (p) => void (p.hidden = hidden))

/** Xoá hẳn một bài (chỉ bài của mình). */
export const deletePost = (id: string) =>
  change((all) => {
    const i = all.findIndex((p) => p.id === id)
    if (i >= 0) all.splice(i, 1)
  })

/** Ẩn mọi bài của một người đăng. */

export const addComment = (id: string, draft: Pick<PostComment, 'author' | 'text' | 'time' | 'avatar' | 'parentId'>) =>
  patch(id, (p) => void p.comments.push({ ...draft, id: `me-${p.comments.length + 1}`, likes: 0, liked: false }))

export const toggleCommentLike = (postId: string, commentId: string) =>
  patch(postId, (p) => {
    const c = p.comments.find((x) => x.id === commentId)
    if (!c) return
    c.liked = !c.liked
    c.likes += c.liked ? 1 : -1
  })

export const addPost = (draft: Pick<Post, 'author' | 'time' | 'tag' | 'text' | 'bg' | 'image' | 'avatar'>) =>
  change((all) => void all.unshift(seed({ ...draft, ownerId: viewer, id: `me-${Date.now()}-${all.length}`, likes: 0 })))
