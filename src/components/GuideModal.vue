<script setup>
import { watch, onUnmounted } from 'vue'
import { useGuide } from '../composables/useGuide'
import { GUIDE_SECTIONS } from '../data/guideSections'
import AppIcon from './AppIcon.vue'

var { activeGuide, closeGuide } = useGuide()

var SECTIONS = GUIDE_SECTIONS

var TRUST_LABELS = {
  authoritative: 'مرجع رسمی',
  trusted: 'معتبر',
  credible: 'قابل اتکا',
  unrated: 'منبع تکمیلی'
}

function handleKeydown(event) {
  if (event.key === 'Escape') closeGuide()
}

watch(activeGuide, (guide) => {
  if (guide) {
    document.addEventListener('keydown', handleKeydown)
    document.body.style.overflow = 'hidden'
  } else {
    document.removeEventListener('keydown', handleKeydown)
    document.body.style.overflow = ''
  }
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="activeGuide"
        class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 sm:px-4"
        role="dialog"
        aria-modal="true"
        :aria-label="`راهنمای ${activeGuide.title}`"
        @click.self="closeGuide"
      >
        <div class="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-xl max-h-[90vh] flex flex-col">
          <header class="flex items-start justify-between gap-3 p-4 sm:p-5 border-b border-slate-100 dark:border-slate-700">
            <div class="min-w-0">
              <p class="text-[11px] text-slate-400">راهنما · {{ activeGuide.itemName }}</p>
              <h3 class="font-semibold text-base sm:text-lg leading-snug">{{ activeGuide.title }}</h3>
            </div>
            <button
              type="button"
              class="min-w-[44px] min-h-[44px] -mt-2 -ml-2 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
              aria-label="بستن"
              @click="closeGuide"
            >
              <AppIcon name="close" :size="18" />
            </button>
          </header>

          <div class="overflow-y-auto p-4 sm:p-5 space-y-5 text-sm leading-7">
            <p v-if="activeGuide.summary">{{ activeGuide.summary }}</p>

            <div v-if="activeGuide.interval" class="rounded-xl bg-brand-50 dark:bg-brand-700/20 px-3 py-2.5">
              <p class="text-[11px] text-brand-700 dark:text-brand-200 mb-1 flex items-center gap-1.5 font-medium">
                <AppIcon name="clock" :size="14" />
                <span>زمان/کیلومتر معمول</span>
              </p>
              <p class="text-xs sm:text-sm">{{ activeGuide.interval }}</p>
            </div>

            <template v-for="section in SECTIONS" :key="section.key">
              <section v-if="activeGuide[section.key].length" class="space-y-2">
                <h4 class="font-semibold text-sm flex items-center gap-2">
                  <AppIcon :name="section.icon" :size="17" :class="section.color" />
                  <span>{{ section.label }}</span>
                </h4>
                <ul class="space-y-1.5 list-disc pr-5 marker:text-brand-400">
                  <li v-for="line in activeGuide[section.key]" :key="line">{{ line }}</li>
                </ul>
              </section>
            </template>

            <section v-if="activeGuide.sources.length" class="space-y-2">
              <h4 class="font-semibold text-sm flex items-center gap-2">
                <AppIcon name="info" :size="17" class="text-slate-500" />
                <span>منابع</span>
              </h4>
              <ul class="space-y-1.5">
                <li
                  v-for="source in activeGuide.sources"
                  :key="source.id"
                  class="flex flex-wrap items-baseline gap-x-2 gap-y-1"
                >
                  <a
                    :href="source.url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-xs sm:text-[13px] text-brand-600 dark:text-brand-300 hover:underline leading-6"
                  >
                    {{ source.title }}
                  </a>
                  <span v-if="TRUST_LABELS[source.trust]" class="text-[10px] text-slate-400">
                    {{ TRUST_LABELS[source.trust] }}
                  </span>
                </li>
              </ul>
            </section>

            <p class="text-[11px] text-slate-400 leading-5">
              این راهنما جنبه‌ی آموزشی دارد. مرجع نهایی، دفترچه‌ی راهنما و دستور سازنده‌ی وسیله شماست.
            </p>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.15s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
