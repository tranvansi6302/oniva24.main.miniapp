import { createSignal, Show } from 'solid-js'
import Bookmark from 'lucide-solid/icons/bookmark'
import Globe from 'lucide-solid/icons/globe'
import Heart from 'lucide-solid/icons/heart'
import Ellipsis from 'lucide-solid/icons/ellipsis'
import MessageCircle from 'lucide-solid/icons/message-circle'
import { t } from '@/core/i18n/i18n'
import { useRequireLogin } from '@/shared/auth/use-require-login'
import CommentSheet from '@/shared/market/CommentSheet'
import Avatar from '@/shared/ui/Avatar'
import PostMenuSheet from '@/shared/market/PostMenuSheet'
import PostPoster from '@/shared/market/PostPoster'
import { setHidden, toggleLike, toggleSave, type Post } from '@/shared/market/posts'
import Img from '@/shared/ui/Img'
import LinkButton from '@/shared/ui/LinkButton'
import './PostCard.css'

/** Một bài cộng đồng: tim, bình luận (mở sheet), lưu, ba chấm mở sheet (ẩn rồi còn dòng Hoàn tác). */
export default function PostCard(p: { post: Post }) {
  const requireLogin = useRequireLogin()
  // sheet bình luận chỉ dựng từ lần mở đầu
  const [mounted, setMounted] = createSignal(false)
  const [open, setOpen] = createSignal(false)
  const comment = () => {
    setMounted(true)
    setOpen(true)
  }
  const [menuMounted, setMenuMounted] = createSignal(false)
  const [menu, setMenu] = createSignal(false)
  const more = () => {
    setMenuMounted(true)
    setMenu(true)
  }
  // sheet ba chấm nằm ngoài khối bài để vẫn trượt xuống được khi bài vừa bị ẩn
  return (
    <>
      <Show
        when={!p.post.hidden}
        fallback={
          <div class="ui-post is-hidden">
            <span class="ui-post-time">{t('COMMUNITY_HIDDEN_M')}</span>
            <LinkButton onClick={() => setHidden(p.post.id, false)}>{t('COMMUNITY_UNDO_M')}</LinkButton>
          </div>
        }
      >
        <article class="ui-post">
          <header class="ui-post-head">
            <Avatar class="ui-post-avatar" size={40} src={p.post.avatar} />
            <span class="ui-post-who">
              <span class="ui-post-author">{p.post.author}</span>
              <span class="ui-post-time">
                {p.post.time} · {p.post.tag} · <Globe size={11} />
              </span>
            </span>
            <button type="button" class="ui-post-more" aria-label={t('COMMUNITY_MORE_M')} onClick={more}>
              <Ellipsis size={20} />
            </button>
          </header>
          <Show when={p.post.bg} fallback={<Show when={p.post.text}>{<p class="ui-post-text">{p.post.text}</p>}</Show>}>
            {(bg) => <PostPoster bg={bg()}>{p.post.text}</PostPoster>}
          </Show>
          <Show when={p.post.image}>
            <Img class="ui-post-image" src={p.post.image} alt="" />
          </Show>
          <footer class="ui-post-foot">
            <button
              type="button"
              class="ui-post-stat"
              classList={{ 'is-liked': p.post.liked }}
              aria-label={t('COMMUNITY_LIKE_M')}
              aria-pressed={p.post.liked}
              onClick={() => {
                if (requireLogin(undefined, () => void (p.post.liked || toggleLike(p.post.id)))) toggleLike(p.post.id)
              }}
            >
              <Heart size={20} fill={p.post.liked ? 'currentColor' : 'none'} />
              {p.post.likes || ''}
            </button>
            <button type="button" class="ui-post-stat" aria-label={t('COMMUNITY_COMMENT_M')} onClick={comment}>
              <MessageCircle size={20} />
              {p.post.comments.length || ''}
            </button>
            <button
              type="button"
              class="ui-post-stat is-save"
              classList={{ 'is-saved': p.post.saved }}
              aria-label={p.post.saved ? t('COMMUNITY_SAVED_M') : t('COMMUNITY_SAVE_M')}
              aria-pressed={p.post.saved}
              onClick={() => {
                if (requireLogin(undefined, () => void (p.post.saved || toggleSave(p.post.id)))) toggleSave(p.post.id)
              }}
            >
              <Bookmark size={20} fill={p.post.saved ? 'currentColor' : 'none'} />
            </button>
          </footer>
          <Show when={mounted()}>
            <CommentSheet post={p.post} visible={open()} onClose={() => setOpen(false)} onReopen={() => setOpen(true)} />
          </Show>
        </article>
      </Show>
      <Show when={menuMounted()}>
        <PostMenuSheet post={p.post} visible={menu()} onClose={() => setMenu(false)} />
      </Show>
    </>
  )
}
