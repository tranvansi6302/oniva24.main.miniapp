import Skeleton from './Skeleton'
import './MenuTile.css'

const MenuTileSkeleton = () => (
  <div class="ui-tile">
    <Skeleton circle height="46px" />
    <Skeleton width="48px" height="10px" radius="999px" />
  </div>
)

export default MenuTileSkeleton
