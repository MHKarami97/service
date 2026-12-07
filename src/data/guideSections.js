/**
 * Guide sections shared by the guide popup and the guide search. Keeping the
 * keys and labels in one place prevents a search hit from pointing at a
 * section the popup does not render (or with a different name).
 */
export var GUIDE_SECTIONS = Object.freeze(
  [
    { key: 'signs', label: 'علائم و صداها', icon: 'bulb', color: 'text-fuchsia-500' },
    { key: 'recommendations', label: 'نکات انتخاب و خرید', icon: 'check-circle', color: 'text-emerald-500' },
    { key: 'alsoConsider', label: 'بهتر است هم‌زمان بررسی/تعویض شود', icon: 'repeat', color: 'text-sky-500' },
    { key: 'askMechanic', label: 'از تعمیرکار بخواهید', icon: 'wrench', color: 'text-amber-500' },
    { key: 'warnings', label: 'هشدارها', icon: 'alert', color: 'text-rose-500' }
  ].map((section) => Object.freeze(section))
)

export var GUIDE_INTRO_FIELDS = Object.freeze(
  [
    { key: 'summary', label: 'خلاصه' },
    { key: 'interval', label: 'زمان/کیلومتر معمول' }
  ].map((field) => Object.freeze(field))
)
