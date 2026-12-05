// The top-level header's eyebrow (style.md §8.8): today's date, day first,
// the same in every app. "Saturday 5 December": the weekday, the day and the
// month written out, never the year, in the reader's language. The words
// come from Intl for the locale; the order is always weekday, day, month.

/**
 * @param {Date} [date] defaults to now
 * @param {string | string[]} [locale] defaults to the page's
 * @returns {string}
 */
export function eyebrowDate(date = new Date(), locale) {
  const parts = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).formatToParts(date);
  // A part keeps the word its language writes after it ("5." in German,
  // "5 de" in Spanish, "5日" in Japanese), but not the commas and spaces that
  // only belonged to the locale's own order.
  const part = (/** @type {string} */ type) => {
    const i = parts.findIndex((p) => p.type === type);
    if (i < 0) return '';
    const next = parts[i + 1];
    const tail = next?.type === 'literal' ? next.value.replace(/^[\s,]+|[\s,]+$/g, '') : '';
    if (!tail || type === 'weekday') return parts[i].value;
    return /^\s/.test(next.value) ? `${parts[i].value} ${tail}` : `${parts[i].value}${tail}`;
  };
  return `${part('weekday')} ${part('day')} ${part('month')}`;
}
