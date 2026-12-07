import { ServiceGuide } from '../models/ServiceGuide'
import { guideDataByCatalogId, allGuideSources } from '../data/guides'
import { defaultServiceCatalog } from '../data/defaultServiceCatalog'

var SEARCH_SECTIONS = [
  { key: 'summary', label: 'خلاصه' },
  { key: 'interval', label: 'بازه سرویس' },
  { key: 'signs', label: 'علائم' },
  { key: 'recommendations', label: 'نکات' },
  { key: 'alsoConsider', label: 'هم‌زمان بررسی کنید' },
  { key: 'askMechanic', label: 'از تعمیرکار بخواهید' },
  { key: 'warnings', label: 'هشدار' }
]

var SNIPPET_MAX_LENGTH = 170

var CHARACTER_MAP = {
  'ي': 'ی',
  'ى': 'ی',
  'ك': 'ک',
  'ة': 'ه',
  'ۀ': 'ه',
  'ٱ': 'ا',
  'أ': 'ا',
  'إ': 'ا',
  'آ': 'ا',
  'ؤ': 'و',
  'ئ': 'ی',
  'ـ': ''
}

/**
 * Normalizes Persian/Arabic text for search: unifies letter variants (ي/ك),
 * strips zero-width and diacritic marks, and maps Persian/Arabic digits to
 * ASCII so "۲۰۶" and "206" match the same guides.
 */
export function normalizeGuideText(value) {
  return String(value ?? '')
    .replace(/[يىكةۀٱأإآؤئـ]/g, (character) => CHARACTER_MAP[character])
    .replace(/[\u200B-\u200F\uFEFF]/g, '')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

function clipSnippet(value) {
  var clean = String(value ?? '').replace(/\s+/g, ' ').trim()
  return clean.length > SNIPPET_MAX_LENGTH ? `${clean.slice(0, SNIPPET_MAX_LENGTH).trim()}…` : clean
}

function collectSearchSections(guide) {
  var collected = []
  SEARCH_SECTIONS.forEach((section) => {
    var value = guide[section.key]
    var lines = Array.isArray(value) ? value : value ? [value] : []
    lines.forEach((line) => collected.push({ label: section.label, text: String(line) }))
  })
  return collected
}

/**
 * Repository Pattern for read-only guide data. Combines the static catalog
 * (names/titles) with guide content and source registry, and returns
 * immutable ServiceGuide value objects. Results are memoized because the
 * data never changes at runtime.
 */
export class GuideRepository {
  constructor(guideData = guideDataByCatalogId, sourceRegistry = allGuideSources, catalog = defaultServiceCatalog) {
    this.guideData = guideData
    this.sourceRegistry = sourceRegistry
    this.catalog = catalog
    this.cache = new Map()
  }

  findCatalogEntry(catalogId) {
    return this.catalog.find((entry) => entry.id === catalogId) ?? null
  }

  find(catalogId, serviceTypeId) {
    var key = `${catalogId}:${serviceTypeId}`
    if (this.cache.has(key)) return this.cache.get(key)

    var guide = this.build(catalogId, serviceTypeId)
    this.cache.set(key, guide)
    return guide
  }

  findByTitle(catalogId, title) {
    var entry = this.findCatalogEntry(catalogId)
    var type = entry?.serviceTypes.find((serviceType) => serviceType.title === title)
    return type ? this.find(catalogId, type.id) : null
  }

  hasGuide(catalogId, serviceTypeId) {
    return Boolean(this.guideData[catalogId]?.[serviceTypeId])
  }

  hasGuideForTitle(catalogId, title) {
    var entry = this.findCatalogEntry(catalogId)
    var type = entry?.serviceTypes.find((serviceType) => serviceType.title === title)
    return Boolean(type && this.hasGuide(catalogId, type.id))
  }

  coverage(catalogId) {
    var entry = this.findCatalogEntry(catalogId)
    var total = entry?.serviceTypes.length ?? 0
    var covered = entry ? entry.serviceTypes.filter((type) => this.hasGuide(catalogId, type.id)).length : 0
    return { total, covered }
  }

  allGuides() {
    var list = []
    this.catalog.forEach((entry) => {
      entry.serviceTypes.forEach((type) => {
        var guide = this.find(entry.id, type.id)
        if (guide) list.push({ entry, type, guide })
      })
    })
    return list
  }

  /**
   * Full-text search across every guide (item name, service title and all
   * guide sections). All query terms must match (AND) and title matches rank
   * first. Returns plain result objects the views can render directly.
   */
  search(rawQuery) {
    var query = normalizeGuideText(rawQuery)
    if (!query) return { query: '', total: 0, results: [] }

    var terms = query.split(' ').filter(Boolean)
    var results = []

    this.allGuides().forEach(({ entry, type, guide }) => {
      var titleText = normalizeGuideText(`${entry.name} ${entry.name} ${type.title}`)
      var sections = collectSearchSections(guide)
      var bodyText = normalizeGuideText(sections.map((section) => section.text).join(' '))
      var haystack = `${titleText} ${bodyText}`

      var matchesAllTerms = terms.every((term) => haystack.includes(term))
      if (!matchesAllTerms) return

      var score = terms.reduce((total, term) => {
        if (titleText.includes(term)) total += 20
        return total + (bodyText.includes(term) ? 1 : 0)
      }, 0)
      if (titleText.includes(query)) score += 60

      var matchedSection = sections.find((section) =>
        terms.some((term) => normalizeGuideText(section.text).includes(term))
      )

      results.push({
        catalogId: entry.id,
        serviceTypeId: type.id,
        itemName: entry.name,
        icon: entry.icon,
        title: type.title,
        score,
        sectionLabel: matchedSection?.label ?? 'خلاصه',
        snippet: clipSnippet(matchedSection?.text ?? guide.summary)
      })
    })

    results.sort((first, second) => second.score - first.score)

    return { query: String(rawQuery).trim(), total: results.length, results }
  }

  build(catalogId, serviceTypeId) {
    var entry = this.findCatalogEntry(catalogId)
    var raw = this.guideData[catalogId]?.[serviceTypeId]
    var type = entry?.serviceTypes.find((serviceType) => serviceType.id === serviceTypeId)
    if (!entry || !raw || !type) return null

    var sources = (raw.sourceIds ?? [])
      .map((id) => ({ id, ...this.sourceRegistry[id] }))
      .filter((source) => source.url)

    return new ServiceGuide({
      catalogId,
      itemName: entry.name,
      serviceTypeId,
      title: type.title,
      sources,
      ...raw
    })
  }
}

export var guideRepository = new GuideRepository()
