import { createSignal, For, Show } from 'solid-js'
import Heart from 'lucide-solid/icons/heart'
import Send from 'lucide-solid/icons/send-horizontal'
import X from 'lucide-solid/icons/x'
import { t } from '@/core/i18n/i18n'
import { withOverlayLoading } from '@/core/loading/overlay-loading'
import { useRequireLogin } from '@/shared/auth/use-require-login'
import PersonAvatar from '@/shared/market/PersonAvatar'
import { addComment, toggleCommentLike, type Post, type PostComment } from '@/shared/market/posts'
import { useMe } from '@/shared/market/use-me'
import BottomSheet from '@/shared/ui/BottomSheet'
import EmptyState from '@/shared/ui/EmptyState'
import './CommentSheet.css'

/** Bình luận của một bài: bong bóng, thích, trả lời một cấp, ô viết cố định ở đáy. */
export default function CommentSheet(p: { post: Post; visible: boolean; onClose: () => void; onReopen: () => void }) {
  let input: HTMLInputElement | undefined
  const me = useMe()
  const requireLogin = useRequireLogin()
  /** Khách chỉ được đọc: đóng sheet rồi mở đăng nhập, xong mở lại sheet. */
  const allowed = () => requireLogin(p.onClose, p.onReopen)
  const [draft, setDraft] = createSignal('')
  const [replyTo, setReplyTo] = createSignal<PostComment>()
  const roots = () => p.post.comments.filter((c) => !c.parentId)
  const replies = (id: string) => p.post.comments.filter((c) => c.parentId === id)

  const send = () => {
    const text = draft().trim()
    if (!text || !allowed()) return
    const target = replyTo()
    const comment = { author: me.name(), avatar: me.avatar(), text, time: t('COMMUNITY_NOW_M'), parentId: target?.parentId ?? target?.id }
    void withOverlayLoading(() => addComment(p.post.id, comment))
    setDraft('')
    setReplyTo(undefined)
  }
  const reply = (c: PostComment) => {
    if (!allowed()) return
    setReplyTo(c)
    input?.focus()
  }

  const Comment = (c: { item: PostComment }) => (
    <div class="ui-comment">
      <PersonAvatar small name={c.item.author} mine={c.item.id.startsWith('me-')} avatar={c.item.avatar} />
      <div class="ui-comment-main">
        <div class="ui-comment-bubble">
          <span class="ui-comment-author">{c.item.author}</span>
          <span class="ui-comment-text">{c.item.text}</span>
        </div>
        <div class="ui-comment-actions">
          <span>{c.item.time}</span>
          <button
            type="button"
            classList={{ 'is-liked': c.item.liked }}
            aria-pressed={c.item.liked}
            onClick={() => {
              if (allowed()) toggleCommentLike(p.post.id, c.item.id)
            }}
          >
            {t('COMMUNITY_LIKE_M')}
          </button>
          <button type="button" onClick={() => reply(c.item)}>
            {t('COMMUNITY_REPLY_M')}
          </button>
          <Show when={c.item.likes}>
            <span class="ui-comment-likes">
              {c.item.likes}
              <span class="ui-post-badge">
                <Heart size={11} fill="currentColor" />
              </span>
            </span>
          </Show>
        </div>
      </div>
    </div>
  )

  return (
    <BottomSheet
      visible={p.visible}
      title={t('COMMUNITY_COMMENT_M')}
      detents={[0.85]}
      grabber
      onClose={p.onClose}
      footer={
        <div class="ui-comment-compose">
          <Show when={replyTo()}>
            {(c) => (
              <div class="ui-comment-replying">
                <span>
                  {t('COMMUNITY_REPLYING_M')} <b>{c().author}</b>
                </span>
                <button type="button" aria-label={t('COMMON_CANCEL_M')} onClick={() => setReplyTo(undefined)}>
                  <X size={16} />
                </button>
              </div>
            )}
          </Show>
          <div class="ui-comment-row">
            <PersonAvatar small mine name={me.name()} avatar={me.avatar()} />
            <input
              ref={input}
              class="ui-comment-input"
              placeholder={t('COMMUNITY_COMMENT_HINT_M')}
              value={draft()}
              enterkeyhint="send"
              onFocus={(e) => {
                if (!allowed()) e.currentTarget.blur()
              }}
              onInput={(e) => setDraft(e.currentTarget.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
            />
            <button type="button" class="ui-comment-send" aria-label={t('COMMUNITY_SEND_M')} disabled={!draft().trim()} onClick={send}>
              <Send size={20} />
            </button>
          </div>
        </div>
      }
    >
      <div class="ui-comments">
        <Show when={p.post.comments.length} fallback={<EmptyState icon="search" title={t('COMMUNITY_NO_COMMENT_M')} />}>
          <For each={roots()}>
            {(c) => (
              <>
                <Comment item={c} />
                <Show when={replies(c.id).length}>
                  <div class="ui-comment-replies">
                    <For each={replies(c.id)}>{(r) => <Comment item={r} />}</For>
                  </div>
                </Show>
              </>
            )}
          </For>
        </Show>
      </div>
    </BottomSheet>
  )
}
