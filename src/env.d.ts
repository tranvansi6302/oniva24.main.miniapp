/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME: string
  readonly VITE_API_BASE_URL: string
  readonly VITE_API_TIMEOUT?: string
  readonly VITE_CONFIG_API_MOCK?: string
  readonly VITE_API_MOCK?: string
  readonly VITE_AUTH_REFRESH_PATH?: string
  readonly VITE_SSO_CALLBACK_URL?: string
  readonly VITE_SSO_APP_CALLBACK_URL?: string
  readonly VITE_SSO_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

