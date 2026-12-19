/**
 * Client-side filtering for the article directory. Works on data attributes
 * rendered at build time, so the full list is always present without JS.
 */
export function initArticleFilter(): void {
  const list = document.querySelector<HTMLElement>('[data-article-list]');
  if (!list) return;

  const queryInput = document.querySelector<HTMLInputElement>('[data-article-filter]');
  const categorySelect = document.querySelector<HTMLSelectElement>('[data-article-category]');
  const typeSelect = document.querySelector<HTMLSelectElement>('[data-article-type]');
  const countOutput = document.querySelector<HTMLOutputElement>('[data-article-count]');
  const empty = document.querySelector<HTMLElement>('[data-article-empty]');

  const items = Array.from(list.querySelectorAll<HTMLElement>('[data-article-item]')).map(
    (wrapper) => ({
      wrapper,
      card: wrapper.querySelector<HTMLElement>('[data-article-card]'),
    }),
  );
  const total = items.length;

  function normalize(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function apply(): void {
    const terms = normalize(queryInput?.value ?? '')
      .split(/\s+/)
      .filter(Boolean);
    const category = categorySelect?.value ?? '';
    const type = typeSelect?.value ?? '';
    let visible = 0;

    for (const item of items) {
      const card = item.card;
      if (!card) continue;
      const haystack = card.dataset.search ?? '';
      const rootCategory = card.dataset.rootCategory ?? '';
      const cardType = card.dataset.type ?? '';
      const matchesText = terms.every((term) => haystack.includes(term));
      const matchesCategory = !category || rootCategory === category;
      const matchesType = !type || cardType === type;
      const show = matchesText && matchesCategory && matchesType;
      item.wrapper.hidden = !show;
      if (show) visible += 1;
    }

    if (countOutput) {
      countOutput.textContent = `Showing ${visible} of ${total}`;
    }
    if (empty) empty.hidden = visible > 0;
  }

  queryInput?.addEventListener('input', apply);
  categorySelect?.addEventListener('change', apply);
  typeSelect?.addEventListener('change', apply);

  // Allow deep links such as /articles/?category=telecommunications.
  const params = new URLSearchParams(window.location.search);
  const initialCategory = params.get('category');
  if (initialCategory && categorySelect) {
    const exists = Array.from(categorySelect.options).some(
      (option) => option.value === initialCategory,
    );
    if (exists) categorySelect.value = initialCategory;
  }
  const initialType = params.get('type');
  if (initialType && typeSelect) {
    const exists = Array.from(typeSelect.options).some((option) => option.value === initialType);
    if (exists) typeSelect.value = initialType;
  }
  const initialQuery = params.get('q');
  if (initialQuery && queryInput) queryInput.value = initialQuery;

  apply();
}
