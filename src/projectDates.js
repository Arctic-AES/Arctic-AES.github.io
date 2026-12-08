// Explicit calendar parsing avoids locale/timezone shifts and invalid rolled-over dates.
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function projectDate(value) {
  const match = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(typeof value === 'string' ? value.trim() : '');
  if (!match) return null;
  const year = Number(match[1]), month = Number(match[2] || 1), day = Number(match[3] || 1);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month < 1 || month > 12 || day < 1 || day > days[month - 1]) return null;
  const lastMonth = match[2] ? month : 12;
  const lastDay = match[3] ? day : days[lastMonth - 1];
  return {
    dateTime: match[0],
    label: match[3] ? `${months[month - 1]} ${day}, ${match[1]}` : match[2] ? `${months[month - 1]} ${match[1]}` : match[1],
    sortKey: `${match[1]}-${match[2] || '01'}-${match[3] || '01'}`,
    endKey: `${match[1]}-${String(lastMonth).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
  };
}
export function projectPeriod(project) {
  const start = projectDate(project.startDate);
  const rawEnd = projectDate(project.endDate);
  const ongoing = project.ongoing === true;
  // An end earlier than the start stays an empty end field, rather than a false range.
  const end = !ongoing && rawEnd && (!start || rawEnd.endKey >= start.sortKey) ? rawEnd : null;
  const hasRange = Boolean(project.startDate?.trim() || project.endDate?.trim() || ongoing);
  const legacy = project.workInProgress && ongoing && !start ? 'Work in progress' : hasRange ? '' : project.timeframe?.trim() || project.year?.trim() || '';
  return { start, end, ongoing, legacy };
}
