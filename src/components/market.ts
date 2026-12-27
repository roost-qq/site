const size = 12;
const collator = new Intl.Collator('zh-CN', { numeric: true });
const normalize = (text: string) => text.normalize('NFKC').toLowerCase().trim();

function readItem(row: HTMLTableRowElement, personas: boolean) {
  const cells = Array.from(row.cells, cell => cell.textContent.trim());
  const [name, id, labels, value, group, description] = cells;
  return {
    name, id, group, value, description, href: row.querySelector('a')?.href,
    tags: personas ? labels.split('、').filter(Boolean) : [labels],
    text: normalize(cells.join(' ')),
  };
}
type Item = ReturnType<typeof readItem>;

function addChoices(select: HTMLSelectElement, values: string[], popularFirst: boolean) {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  const sorted = [...counts].sort(([a, n], [b, m]) =>
    (popularFirst && m - n) || collator.compare(a, b));
  for (const [value, count] of sorted) {
    select.add(new Option((value === '—' ? '未分级' : value) + ' · ' + count, value));
  }
}

function card(item: Item, template: HTMLTemplateElement, personas: boolean) {
  const fragment = template.content.cloneNode(true) as DocumentFragment;
  const link = fragment.querySelector('a')!;
  link.href = item.href!;
  link.textContent = item.name;
  fragment.querySelector('code')!.textContent = item.id;
  const detail = fragment.querySelector('p')!;
  detail.textContent = personas ? item.value + ' 字 · 合集包 ' + item.group : item.description;
  const footer = fragment.querySelector('footer')!;
  for (const tag of item.tags) {
    const badge = document.createElement('span');
    badge.textContent = tag;
    footer.append(badge);
  }
  if (!personas) footer.append('v' + item.value + ' · ' + (item.group === '—' ? '未分级' : item.group));
  return fragment;
}

function sortItems(items: Item[], sort: string) {
  if (sort === 'name' || sort === 'id') items.sort((a, b) => collator.compare(a[sort], b[sort]));
  if (sort === 'long' || sort === 'short') {
    const direction = sort === 'long' ? -1 : 1;
    items.sort((a, b) => direction * (Number(a.value) - Number(b.value)));
  }
}

function marketControls(root: HTMLElement) {
  const template = root.querySelector('template')!;
  const list = root.querySelector('ul')!;
  const status = root.querySelector<HTMLElement>('[role="status"]')!;
  const search = root.querySelector('input')!;
  const select = (name: string) => root.querySelector<HTMLSelectElement>('select[name="' + name + '"]')!;
  const tag = select('tag'), group = select('group'), sort = select('sort'), jump = select('page');
  const choices = [tag, group, sort];
  const prev = root.querySelector<HTMLButtonElement>('[data-prev]')!;
  const next = root.querySelector<HTMLButtonElement>('[data-next]')!;
  return { root, template, list, status, search, tag, group, sort, jump, choices, prev, next };
}

type Controls = ReturnType<typeof marketControls>;

function filterMarket(items: Item[], { search, tag, group, sort }: Controls, requested: number) {
  const words = normalize(search.value).split(/\s+/);
  const matches = items.filter(item =>
    (!tag.value || item.tags.includes(tag.value)) &&
    (!group.value || item.group === group.value) &&
    words.every(word => item.text.includes(word)));
  sortItems(matches, sort.value);
  const pages = Math.max(1, Math.ceil(matches.length / size));
  const page = Number.isSafeInteger(requested) ? Math.min(Math.max(1, requested), pages) : 1;
  return { matches, pages, page };
}

function showResults(ui: Controls, results: ReturnType<typeof filterMarket>, personas: boolean) {
  const { root, template, list, status, prev, next, jump } = ui;
  const { matches, pages, page } = results;
  const start = (page - 1) * size;
  list.replaceChildren(...matches.slice(start, start + size).map(item => card(item, template, personas)));
  status.textContent = matches.length
    ? '共 ' + matches.length + ' 项 · 第 ' + page + ' / ' + pages + ' 页'
    : '没有匹配项，试试减少关键词或清空筛选。';
  prev.disabled = page === 1;
  next.disabled = page === pages;
  jump.replaceChildren(...Array.from({ length: pages }, (_, i) => new Option('第 ' + (i + 1) + ' 页', String(i + 1))));
  jump.value = String(page);
  root.querySelector('nav')!.hidden = pages === 1;
}

function saveFilters({ search, tag, group, sort }: Controls, page: number, push: boolean) {
  const url = new URL(location.href);
  const state = { q: search.value, tag: tag.value, group: group.value, sort: sort.value, page: page > 1 ? String(page) : '' };
  for (const [key, value] of Object.entries(state)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (url.href !== location.href) history[push ? 'pushState' : 'replaceState'](history.state, '', url);
}

function bindControls(ui: Controls, render: (page: number, push?: boolean) => void) {
  const { root, status, search, choices, jump, prev, next } = ui;
  function restore() {
    const params = new URLSearchParams(location.search);
    search.value = params.get('q') ?? '';
    for (const choice of choices) {
      choice.value = params.get(choice.name) ?? '';
      if (choice.selectedIndex < 0) choice.selectedIndex = 0;
    }
    render(Number(params.get('page')));
  }

  function goTo(page: number) {
    render(page, true);
    status.focus({ preventScroll: true });
    status.scrollIntoView({ block: 'start' });
  }

  restore();
  search.addEventListener('input', () => render(1));
  for (const choice of choices) choice.addEventListener('change', () => render(1, true));
  root.querySelector('[data-reset]')!.addEventListener('click', () => {
    search.value = '';
    for (const choice of choices) choice.selectedIndex = 0;
    render(1, true);
    search.focus();
  });
  prev.addEventListener('click', () => goTo(Number(jump.value) - 1));
  next.addEventListener('click', () => goTo(Number(jump.value) + 1));
  jump.addEventListener('change', () => goTo(Number(jump.value)));
  window.addEventListener('popstate', restore);
}

function isRowValid({ row, personas }: { row: HTMLTableRowElement; personas: boolean }) {
  if (row.cells.length !== (personas ? 5 : 6)) return false;
  return Boolean(row.querySelector('a[href]'));
}

function validRows({ table, personas }: { table: HTMLTableElement; personas: boolean }) {
  const rows = Array.from(table.tBodies[0]?.rows ?? []);
  if (!rows.length) return [];
  if (!rows.every(row => isRowValid({ row, personas }))) return [];
  return rows;
}

// 复用同步生成的表格作为唯一数据源。格式不符时保留表格，避免空白页。
export function enhanceMarket(root: HTMLElement, table: HTMLTableElement) {
  const personas = root.dataset.kind === 'personas';
  const rows = validRows({ table, personas });
  if (!rows.length) return;
  const items = rows.map(row => readItem(row, personas));
  const ui = marketControls(root);
  addChoices(ui.tag, items.flatMap(item => item.tags), true);
  addChoices(ui.group, items.map(item => item.group), false);
  bindControls(ui, (requested, push = false) => {
    const results = filterMarket(items, ui, requested);
    showResults(ui, results, personas);
    saveFilters(ui, results.page, push);
  });
  table.replaceWith(root);
  root.hidden = false;
}
