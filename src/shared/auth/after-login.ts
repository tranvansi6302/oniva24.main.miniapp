/** Việc đang làm dở lúc bị đòi đăng nhập (mở sheet đặt, thích bài…): đăng nhập xong thì làm tiếp. */
let pending: (() => void) | undefined

/** Đủ lâu để màn đăng nhập trượt đi xong rồi mới mở sheet. */
const DELAY = 400

export const setAfterLogin = (job?: () => void) => {
  pending = job
}

/** Màn đăng nhập gọi khi đăng nhập thành công. */
export const runAfterLogin = () => {
  const job = pending
  pending = undefined
  if (job) setTimeout(job, DELAY)
}
