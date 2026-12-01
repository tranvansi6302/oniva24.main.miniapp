import { registerMocks, type MockApi } from 'homebooking-kit/http/mock'

/**
 * Nạp mọi `features/<tên>/mock.ts` (chỉ khi chạy `pnpm dev:mock`). main.tsx gọi qua import động sau điều kiện
 * `import.meta.env.DEV`, nên bản build không chứa file này lẫn dữ liệu giả.
 */
export const loadMocks = async () => {
  const modules = import.meta.glob<{ default: (m: MockApi) => void }>('/src/features/*/mock.ts')
  for (const load of Object.values(modules)) registerMocks((await load()).default)
  console.info(`[mock] đã nạp ${Object.keys(modules).length} file mock`)
}
