/** Vai trò đăng nhập: khách (customer) và đối tác (partner) là hai loại tài khoản, hai phiên riêng (core/auth/session.ts). */
export type LoginRole = 'customer' | 'partner'

export const LOGIN_ROLES: readonly LoginRole[] = ['customer', 'partner']

export const isLoginRole = (v: unknown): v is LoginRole => v === 'customer' || v === 'partner'
