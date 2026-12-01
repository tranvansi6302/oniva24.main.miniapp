import { createContext, useContext } from 'solid-js'

/** Key tab = `id` trong manifest của feature (xem ./menu.ts). */
export type TabKey = string

/** Việc của khung ngoài mà màn con gọi được (chuyển tab…). */
export type ShellApi = { selectTab: (key: TabKey) => void }

export const ShellContext = createContext<ShellApi>({ selectTab: () => {} })
export const useShell = () => useContext(ShellContext)
