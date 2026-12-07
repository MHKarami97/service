<script setup>
import { computed, ref } from 'vue'
import { useServiceStore } from '../stores/serviceStore'
import { guideRepository } from '../services/GuideRepository'
import { useGuide } from '../composables/useGuide'
import GuideModal from '../components/GuideModal.vue'
import GuideButton from '../components/GuideButton.vue'
import AppIcon from '../components/AppIcon.vue'

var store = useServiceStore()
var { openGuide } = useGuide()

var GROUPS = [
  { type: 'vehicle', label: 'وسایل نقلیه' },
  { type: 'appliance', label: 'لوازم خانه' }
]

var query = ref('')

var groupedCatalog = computed(() =>
  GROUPS.map((group) => ({
    label: group.label,
    entries: store.catalog
      .filter((entry) => entry.type === group.type)
      .map((entry) => ({
        entry,
        coverage: guideRepository.coverage(entry.id),
        types: entry.serviceTypes.map((type) => ({
          ...type,
          hasGuide: guideRepository.hasGuide(entry.id, type.id)
        }))
      }))
  }))
)

var searchState = computed(() => guideRepository.search(query.value))
var isSearching = computed(() => searchState.value.query.length > 0)

function clearSearch() {
  query.value = ''
}
</script>

<template>
  <section class="space-y-8">
    <div class="space-y-3">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold">راهنمای سرویس</h1>
        <p class="text-sm text-slate-400 mt-1">برای هر سرویس بخوانید چه چیزی را بررسی، چه چیزی را هم‌زمان تعویض و چه چیزی را از تعمیرکار بخواهید.</p>
      </div>

      <div class="relative" role="search">
        <span class="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true">
          <AppIcon name="search" :size="18" />
        </span>
        <input
          v-model="query"
          type="search"
          inputmode="search"
          autocomplete="off"
          aria-label="جستجو در همه راهنماها"
          placeholder="جستجو در همه راهنماها؛ مثلاً صدای بلبرینگ، دیفراست، جرم‌گیری"
          class="w-full min-h-[48px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pr-11 pl-11 py-2.5 text-sm placeholder:text-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-200 dark:focus:ring-brand-900/40"
        />
        <button
          v-if="query"
          type="button"
          class="absolute left-2 top-1/2 -translate-y-1/2 flex size-9 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
          aria-label="پاک کردن جستجو"
          @click="clearSearch"
        >
          <AppIcon name="close" :size="16" />
        </button>
      </div>
    </div>

    <section v-if="isSearching" class="space-y-3" aria-live="polite">
      <p class="text-sm text-slate-500 dark:text-slate-400">
        <template v-if="searchState.total">
          {{ searchState.total.toLocaleString('fa-IR') }} راهنما برای «{{ searchState.query }}» پیدا شد
        </template>
        <template v-else>راهنمایی برای «{{ searchState.query }}» پیدا نشد.</template>
      </p>

      <ul v-if="searchState.total" class="space-y-2">
        <li v-for="result in searchState.results" :key="`${result.catalogId}:${result.serviceTypeId}`">
          <button
            type="button"
            class="w-full text-right rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 sm:p-4 flex items-start gap-3 hover:border-brand-400 dark:hover:border-brand-500 transition-colors"
            @click="openGuide(result.catalogId, result.serviceTypeId)"
          >
            <span class="flex size-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/25 dark:text-brand-300 flex-shrink-0">
              <AppIcon :name="result.icon" :size="20" />
            </span>
            <span class="min-w-0 flex-1 space-y-1">
              <span class="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span class="text-[11px] text-slate-400">{{ result.itemName }}</span>
                <span class="text-sm font-medium">{{ result.title }}</span>
              </span>
              <span class="block text-[11px] text-brand-600 dark:text-brand-300">{{ result.sectionLabel }}</span>
              <span class="block text-xs text-slate-500 dark:text-slate-400 leading-6 line-clamp-2">{{ result.snippet }}</span>
            </span>
          </button>
        </li>
      </ul>

      <p v-else class="rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 p-6 text-center text-sm text-slate-400">
        واژه‌ی دیگری را امتحان کنید؛ مثلاً نام قطعه، علامت خرابی یا بخشی از توضیح راهنما.
      </p>
    </section>

    <div v-else class="space-y-8">
      <div v-for="group in groupedCatalog" :key="group.label" class="space-y-3">
        <h2 class="text-sm font-semibold text-slate-500 dark:text-slate-400">{{ group.label }}</h2>

      <details
        v-for="row in group.entries"
        :key="row.entry.id"
        class="group rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
      >
        <summary class="flex items-center gap-3 p-4 cursor-pointer list-none min-h-[56px]">
          <div class="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/25 dark:text-brand-300 flex-shrink-0">
            <AppIcon :name="row.entry.icon" :size="22" />
          </div>
          <span class="flex-1 font-medium text-sm sm:text-base">{{ row.entry.name }}</span>
          <span class="text-[11px] text-slate-400">
            {{ row.coverage.covered.toLocaleString('fa-IR') }} از {{ row.coverage.total.toLocaleString('fa-IR') }} راهنما
          </span>
        </summary>

        <ul class="px-4 pb-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <li
            v-for="type in row.types"
            :key="type.id"
            class="flex items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-700/40 px-3 py-2"
          >
            <span class="text-xs sm:text-sm">{{ type.title }}</span>
            <GuideButton v-if="type.hasGuide" compact @click="openGuide(row.entry.id, type.id)" />
            <span v-else class="text-[11px] text-slate-400">به‌زودی</span>
          </li>
        </ul>
      </details>
      </div>
    </div>
  </section>

  <GuideModal />
</template>

<style scoped>
input[type='search']::-webkit-search-cancel-button,
input[type='search']::-webkit-search-decoration {
  -webkit-appearance: none;
  appearance: none;
}
</style>
