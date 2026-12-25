import type { Component } from 'solid-js'

/** Icon SVG của Lucide (lucide-solid, đóng gói trong app, chạy offline). Import từng icon: `import House from 'lucide-solid/icons/house'`. */
export type SvgIcon = Component<{ size?: number; strokeWidth?: number; color?: string; class?: string }>
