// Chạy trước mọi file test (vitest.config.ts → setupFiles)
afterEach(() => {
  localStorage.clear()
})
