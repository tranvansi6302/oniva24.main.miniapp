import { For, Show } from 'solid-js'
import { img } from '@/core/assets/image-map'
import { t } from '@/core/i18n/i18n'
import HomeHeader from '@/features/home/components/HomeHeader'
import HomeShortcuts from '@/features/home/components/HomeShortcuts'
import MarketRow from '@/features/home/components/MarketRow'
import NewsFeed from '@/features/home/components/NewsFeed'
import { useHomeNav } from '@/features/home/navigation'
import PostCard from '@/shared/market/PostCard'
import { communityPosts } from '@/shared/market/posts'
import SectionHead from '@/shared/ui/SectionHead'

const iconNews = img('HOME_TITLE_NEWS_M')
const iconFeatured = img('HOME_TITLE_FEATURED_M')
const iconAds = img('HOME_TITLE_ADS_M')

/** Số bài cộng đồng hiện ở trang chủ. */
const HOME_POSTS_SHOWN = 2
/** Cộng đồng đang tắt: không hiện mục bài viết ở trang chủ (mã giữ nguyên, bật lại bằng true). */
const SHOW_COMMUNITY = false

/** Trang chủ: đầu trang, đặt nhanh + lối vào các mảng, rồi các section theo thứ tự ưu tiên (món ngon, rao vặt, OCOP, lưu trú, việc làm, cộng đồng, tin tức). */
export default function HomeLayoutB() {
  const go = useHomeNav()
  return (
    <div class="home home-b">
      <HomeHeader />
      <section class="home-b-block">
        <HomeShortcuts />
      </section>
      <section class="home-b-flush">
        <SectionHead
          icon={iconFeatured}
          title={t('HOME_FOOD_TITLE_M')}
          subtitle={t('HOME_FOOD_SUB_M')}
          action={t('HOME_SEE_ALL_M')}
          arrow
          onAction={() => go.market('food')}
        />
        <MarketRow kind="food" wide />
      </section>
      <section class="home-b-flush">
        <SectionHead
          icon={iconAds}
          title={t('HOME_ADS_TITLE_M')}
          subtitle={t('HOME_ADS_SUB_M')}
          action={t('HOME_SEE_ALL_M')}
          arrow
          onAction={() => go.market('ads')}
        />
        <MarketRow kind="ads" wide />
      </section>
      <section class="home-b-flush">
        <SectionHead title={t('HOME_OCOP_TITLE_M')} subtitle={t('HOME_OCOP_SUB_M')} action={t('HOME_SEE_ALL_M')} arrow onAction={() => go.market('ocop')} />
        <MarketRow kind="ocop" />
      </section>
      <section class="home-b-flush">
        <SectionHead title={t('HOME_STAY_TITLE_M')} subtitle={t('HOME_STAY_SUB_M')} action={t('HOME_SEE_ALL_M')} arrow onAction={() => go.market('stay')} />
        <MarketRow kind="stay" wide />
      </section>
      <section class="home-b-flush">
        <SectionHead title={t('HOME_JOB_TITLE_M')} subtitle={t('HOME_JOB_SUB_M')} action={t('HOME_SEE_ALL_M')} arrow onAction={() => go.market('job')} />
        <MarketRow kind="job" wide />
      </section>
      <Show when={SHOW_COMMUNITY}>
        <section class="home-b-flush">
          <SectionHead title={t('HOME_COMMUNITY_TITLE_M')} subtitle={t('HOME_COMMUNITY_SUB_M')} action={t('HOME_SEE_ALL_M')} arrow onAction={go.community} />
          <For each={communityPosts.filter((x) => !x.hidden).slice(0, HOME_POSTS_SHOWN)}>{(p) => <PostCard post={p} />}</For>
        </section>
      </Show>
      <section class="home-b-flush is-padded">
        <SectionHead icon={iconNews} title={t('HOME_NEWS_TITLE_M')} subtitle={t('HOME_NEWS_SUB_M')} action={t('HOME_SEE_ALL_M')} arrow onAction={go.news} />
        <NewsFeed />
      </section>
    </div>
  )
}
