import { createRouter, createWebHistory } from 'vue-router'

var DEFAULT_TITLE = 'مدیریت سرویس | ثبت تاریخچه و یادآوری سرویس دوره‌ای خودرو و لوازم خانه'
var DEFAULT_DESCRIPTION =
  'اپلیکیشن رایگان و آفلاین مدیریت سرویس‌های دوره‌ای خودرو، موتورسیکلت، دوچرخه و لوازم خانگی با ثبت تاریخچه تعمیرات، هزینه، کیلومتر و یادآوری موعد سرویس بعدی.'
var SITE_ORIGIN = 'https://service.mhkarami97.ir'

var HomeView = () => import('../views/HomeView.vue')
var ItemDetailView = () => import('../views/ItemDetailView.vue')
var UpcomingView = () => import('../views/UpcomingView.vue')
var GuideView = () => import('../views/GuideView.vue')
var SettingsView = () => import('../views/SettingsView.vue')

var routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: {
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION
    }
  },
  {
    path: '/upcoming',
    name: 'upcoming',
    component: UpcomingView,
    meta: {
      title: 'سرویس‌های پیش رو | مدیریت سرویس',
      description: 'مشاهده و اولویت‌بندی سرویس‌های دوره‌ای نزدیک به موعد و گذشته از موعد خودرو و لوازم خانگی.'
    }
  },
  {
    path: '/guide',
    name: 'guide',
    component: GuideView,
    meta: {
      title: 'راهنمای سرویس دوره‌ای خودرو و لوازم خانه | مدیریت سرویس',
      description: 'مرجع دوره‌های زمانی و کیلومتری پیشنهادی برای سرویس خودرو، موتورسیکلت، دوچرخه و لوازم خانگی.'
    }
  },
  {
    path: '/settings',
    name: 'settings',
    component: SettingsView,
    meta: {
      title: 'تنظیمات و پشتیبان‌گیری | مدیریت سرویس',
      description: 'خروجی و ورودی فایل پشتیبان JSON و مدیریت همگام‌سازی ابری در اپلیکیشن مدیریت سرویس.'
    }
  },
  {
    path: '/item/:id',
    name: 'item-detail',
    component: ItemDetailView,
    props: true,
    meta: {
      title: 'جزئیات و تاریخچه سرویس وسیله | مدیریت سرویس',
      description: 'مشاهده و ثبت رکوردهای سرویس، هزینه، قطعات مصرفی و موعد سرویس بعدی وسیله.'
    }
  }
]

var router = createRouter({
  history: createWebHistory(),
  routes
})

router.afterEach((to) => {
  var title = to.meta?.title || DEFAULT_TITLE
  var description = to.meta?.description || DEFAULT_DESCRIPTION
  var canonicalHref = `${SITE_ORIGIN}${to.path === '/' ? '/' : to.path}`

  document.title = title

  var metaDesc = document.querySelector('meta[name="description"]')
  if (metaDesc) metaDesc.setAttribute('content', description)

  var ogTitle = document.querySelector('meta[property="og:title"]')
  if (ogTitle) ogTitle.setAttribute('content', title)

  var ogDesc = document.querySelector('meta[property="og:description"]')
  if (ogDesc) ogDesc.setAttribute('content', description)

  var ogUrl = document.querySelector('meta[property="og:url"]')
  if (ogUrl) ogUrl.setAttribute('content', canonicalHref)

  var twitterTitle = document.querySelector('meta[name="twitter:title"]')
  if (twitterTitle) twitterTitle.setAttribute('content', title)

  var twitterDesc = document.querySelector('meta[name="twitter:description"]')
  if (twitterDesc) twitterDesc.setAttribute('content', description)

  var canonical = document.querySelector('link[rel="canonical"]')
  if (canonical) canonical.setAttribute('href', canonicalHref)
})

export default router
