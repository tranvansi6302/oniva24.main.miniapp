// Chạy trước mọi file test (vitest.config.ts → setupFiles)
afterEach(() => {
  if (typeof localStorage !== 'undefined') localStorage.clear()
})
