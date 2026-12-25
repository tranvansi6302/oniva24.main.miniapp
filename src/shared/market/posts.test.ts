import { describe, expect, it } from 'vitest'
import { addComment, addPost, communityPosts, deletePost, setHidden, setViewer, toggleCommentLike, toggleLike, toggleSave } from '@/shared/market/posts'

describe('bài cộng đồng', () => {
  it('đăng bài mới lên đầu, giữ nền đã chọn', () => {
    addPost({ author: 'Tôi', time: 'Vừa xong', tag: 'Cộng đồng', text: 'Xin chào', bg: 'night' })
    expect(communityPosts[0]).toMatchObject({ text: 'Xin chào', bg: 'night', likes: 0, saved: false })
  })

  it('tim, lưu, ẩn và bình luận sửa đúng bài, không thay đối tượng bài', () => {
    const post = communityPosts[0]
    toggleLike(post.id)
    toggleSave(post.id)
    setHidden(post.id, true)
    addComment(post.id, { author: 'An', text: 'Hay quá', time: 'Vừa xong' })
    toggleCommentLike(post.id, post.comments[0].id)
    expect(communityPosts[0]).toBe(post)
    expect(post).toMatchObject({ liked: true, likes: 1, saved: true, hidden: true })
    expect(post.comments).toMatchObject([{ text: 'Hay quá', liked: true, likes: 1 }])
  })

  it('dấu tim, lưu theo từng tài khoản; khách không thấy dấu nào', () => {
    const id = communityPosts.at(-1)!.id
    const post = () => communityPosts.find((p) => p.id === id)!
    setViewer('a')
    toggleSave(id)
    toggleLike(id)
    setViewer(undefined)
    expect(post()).toMatchObject({ saved: false, liked: false })
    setViewer('b')
    expect(post().saved).toBe(false)
    setViewer('a')
    expect(post()).toMatchObject({ saved: true, liked: true })
    setViewer(undefined)
  })

  it('xoá đúng bài của mình, bài khác giữ nguyên', () => {
    addPost({ author: 'Tôi', time: 'Vừa xong', tag: 'Cộng đồng', text: 'Sắp xoá' })
    const { id } = communityPosts[0]!
    const before = communityPosts.length
    deletePost(id)
    expect(communityPosts).toHaveLength(before - 1)
    expect(communityPosts.some((p) => p.id === id)).toBe(false)
  })
})
