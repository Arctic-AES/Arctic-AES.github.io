export const ALL_FILES = '@all';
export const GENERAL_FILES = '@general';
export const emptyWorkspace = () => ({ groups: [], files: [] });
const clean = value => typeof value === 'string' ? value.trim() : '';

// Published attachments may be same-origin paths or ordinary web links.
export function attachmentUrl(value) {
  const url = clean(value);
  if (!url || /[\u0000-\u0020\u007f]/.test(url) || url.startsWith('//')) return undefined;
  if (url.startsWith('/') && !url.includes('\\')) return url;
  try {
    const parsed = new URL(url);
    if (['https:', 'http:'].includes(parsed.protocol) && !parsed.username && !parsed.password) return parsed.href;
  } catch { /* Invalid links render as unavailable, never executable links. */ }
  return undefined;
}

export function fileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let size = bytes / 1024, unit = 0;
  while (size >= 1024 && unit < units.length - 1) { size /= 1024; unit++; }
  return `${size.toFixed(size < 10 ? 1 : 0)} ${units[unit]}`;
}

export function fileExtension(name) {
  const match = clean(name).match(/\.([^.]+)$/);
  return match ? match[1].toUpperCase().slice(0, 12) : 'FILE';
}

export function projectFileLibrary(project, workspace = emptyWorkspace()) {
  const groups = [];
  const files = [];
  const addPublished = (entries, groupId) => {
    if (!Array.isArray(entries)) return;
    entries.forEach((file, index) => {
      if (!file || typeof file !== 'object') return;
      const href = attachmentUrl(file.url);
      let filename = '';
      try { filename = decodeURIComponent((href || '').split('/').pop().split('?')[0]); } catch {}
      files.push({ ...file, id: `published:${groupId}:${index}`, name: clean(file.name) || filename || 'Attachment', groupId, href, local: false });
    });
  };
  addPublished(project.files, GENERAL_FILES);
  (Array.isArray(project.fileGroups) ? project.fileGroups : []).forEach((group, index) => {
    if (!group || typeof group !== 'object') return;
    const base = `published:${clean(group.id) || index}`;
    let id = base, duplicate = 1;
    while (groups.some(item => item.id === id)) id = `${base}:duplicate-${duplicate++}`;
    groups.push({ id, name: clean(group.name) || `Run ${index + 1}`, notes: clean(group.notes), local: false });
    addPublished(group.files, id);
  });
  groups.push(...workspace.groups.map(group => ({ ...group, local: true })));
  const validGroups = new Set([GENERAL_FILES, ...groups.map(group => group.id)]);
  files.push(...workspace.files.map(file => ({ ...file, groupId: validGroups.has(file.groupId) ? file.groupId : GENERAL_FILES, local: true })));
  return { groups, files };
}

export function removeFileGroup(workspace, groupId) {
  return {
    ...workspace,
    groups: workspace.groups.filter(group => group.id !== groupId),
    files: workspace.files.map(file => file.groupId === groupId ? { ...file, groupId: GENERAL_FILES } : file)
  };
}
