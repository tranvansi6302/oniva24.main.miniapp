import Beer from 'lucide-solid/icons/beer'
import BrushCleaning from 'lucide-solid/icons/brush-cleaning'
import BusFront from 'lucide-solid/icons/bus-front'
import Car from 'lucide-solid/icons/car'
import Coffee from 'lucide-solid/icons/coffee'
import Cookie from 'lucide-solid/icons/cookie'
import CupSoda from 'lucide-solid/icons/cup-soda'
import Droplet from 'lucide-solid/icons/droplet'
import Drumstick from 'lucide-solid/icons/drumstick'
import Fish from 'lucide-solid/icons/fish'
import GlassWater from 'lucide-solid/icons/glass-water'
import Hamburger from 'lucide-solid/icons/hamburger'
import Hotel from 'lucide-solid/icons/hotel'
import House from 'lucide-solid/icons/house'
import LayoutGrid from 'lucide-solid/icons/layout-grid'
import Megaphone from 'lucide-solid/icons/megaphone'
import Milk from 'lucide-solid/icons/milk'
import Motorbike from 'lucide-solid/icons/motorbike'
import Package from 'lucide-solid/icons/package'
import Pizza from 'lucide-solid/icons/pizza'
import Popcorn from 'lucide-solid/icons/popcorn'
import Salad from 'lucide-solid/icons/salad'
import Sandwich from 'lucide-solid/icons/sandwich'
import Snowflake from 'lucide-solid/icons/snowflake'
import Soup from 'lucide-solid/icons/soup'
import Sparkles from 'lucide-solid/icons/sparkles'
import Trees from 'lucide-solid/icons/trees'
import Truck from 'lucide-solid/icons/truck'
import Utensils from 'lucide-solid/icons/utensils'
import Wheat from 'lucide-solid/icons/wheat'
import Wrench from 'lucide-solid/icons/wrench'
import Zap from 'lucide-solid/icons/zap'

export type ArtTone = 'primary' | 'accent' | 'warning' | 'success' | 'info'

/** Icon thay ảnh cho mục chưa có ảnh thật, kèm màu nền của nó. App dùng icon, không dùng emoji. */
export const ART_ICONS = {
  beer: [Beer, 'warning'],
  'brush-cleaning': [BrushCleaning, 'info'],
  'bus-front': [BusFront, 'info'],
  car: [Car, 'info'],
  coffee: [Coffee, 'accent'],
  cookie: [Cookie, 'warning'],
  'cup-soda': [CupSoda, 'primary'],
  droplet: [Droplet, 'warning'],
  drumstick: [Drumstick, 'accent'],
  fish: [Fish, 'info'],
  'glass-water': [GlassWater, 'info'],
  hamburger: [Hamburger, 'warning'],
  hotel: [Hotel, 'info'],
  house: [House, 'success'],
  'layout-grid': [LayoutGrid, 'info'],
  megaphone: [Megaphone, 'primary'],
  milk: [Milk, 'info'],
  motorbike: [Motorbike, 'primary'],
  package: [Package, 'accent'],
  pizza: [Pizza, 'accent'],
  popcorn: [Popcorn, 'warning'],
  salad: [Salad, 'success'],
  sandwich: [Sandwich, 'warning'],
  snowflake: [Snowflake, 'info'],
  soup: [Soup, 'primary'],
  sparkles: [Sparkles, 'primary'],
  trees: [Trees, 'success'],
  truck: [Truck, 'success'],
  utensils: [Utensils, 'accent'],
  wheat: [Wheat, 'warning'],
  wrench: [Wrench, 'info'],
  zap: [Zap, 'primary'],
} as const

export type ArtIcon = keyof typeof ART_ICONS

export const isArtIcon = (v: string | undefined): v is ArtIcon => !!v && v in ART_ICONS
