const normalize = value => String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function findConnectionItems(items, query) {
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return items.filter(item => {
    const text = normalize([item.title, item.kind, item.projectLevel, item.parentTitle, item.dateLabel, ...(item.disciplines || [])].join(' '));
    return words.every(word => text.includes(word));
  });
}

export function connectionNeighborhood(selected, links, validIds) {
  const known = validIds ? new Set(validIds) : null;
  const neighborhood = new Set();
  if (!selected || known && !known.has(selected)) return neighborhood;
  neighborhood.add(selected);
  for (const link of links) {
    if (link.source === selected && (!known || known.has(link.target))) neighborhood.add(link.target);
    if (link.target === selected && (!known || known.has(link.source))) neighborhood.add(link.source);
  }
  return neighborhood;
}
