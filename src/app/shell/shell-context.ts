import { createContext, createRoot, createSignal, useContext } from 'solid-js'

/** Key tab = `id` trong manifest của feature (xem ./menu.ts). */
export type TabKey = string

/** Việc của khung ngoài mà màn con gọi được (chuyển tab…). */
export type ShellApi = { selectTab: (key: TabKey) => void }

export const ShellContext = createContext<ShellApi>({ selectTab: () => {} })
export const useShell = () => useContext(ShellContext)

const [requested, setRequested] = createRoot(() => createSignal<{ key: TabKey } | null>(null, { equals: false }))
/** Tab màn push xin mở (AppShell nghe). */
export const requestedTab = requested

/**
 * Chuyển tab từ bất kỳ đâu, kể cả màn push (nằm ngoài ShellContext). Màn push gọi `stack.popToRoot()` trước để về khung tab.
 */
export const openTab = (key: TabKey) => setRequested({ key })
