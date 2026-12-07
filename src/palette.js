export const colorPrimitives = {
  '--neutral-0':'#ffffff',
  '--neutral-50':'#f1f5fb', '--neutral-100':'#f5f8fc',
  '--neutral-400':'#bdcadc', '--neutral-500':'#718bad', '--neutral-600':'#465a73',
  '--neutral-700':'#354963', '--neutral-800':'#172941', '--neutral-850':'#132238',
  '--neutral-900':'#0a1423', '--neutral-950':'#080f1b',
  '--citron-300':'#d9f36a', '--citron-400':'#cbe45a', '--citron-800':'#3b4600', '--citron-950':'#131508',
  '--ambient-blue':'#2856ed', '--ambient-cyan':'#36b0c1'
};
export const ugaColors = {
  '--uga-black':'#000000', '--uga-white':'#ffffff', '--uga-red':'#ba0c2f',
  '--uga-black-900':'#151214', '--uga-black-800':'#201b1e', '--uga-black-700':'#2b2428',
  '--uga-gray-700':'#50464c', '--uga-gray-500':'#93858d', '--uga-gray-200':'#d7cbd1',
  '--uga-red-950':'#35161e', '--uga-red-900':'#641024', '--uga-red-800':'#820c27',
  '--uga-red-700':'#9e0827', '--uga-red-300':'#ff9eb2', '--uga-red-150':'#ffd6df'
};
const typography = {
  night: {
    '--heading-gradient':'linear-gradient(115deg,#f5f8fd 12%,#e5edf9 58%,#b8cbea)',
    '--signature-gradient':'linear-gradient(110deg,#cedcff 5%,#a9c3ff 58%,#8baaf2)',
    '--brand-glint':'#ffffff'
  },
  day: {
    '--heading-gradient':'linear-gradient(115deg,#1c2b41 15%,#25394f 60%,#405c81)',
    '--signature-gradient':'linear-gradient(110deg,#213b83,#3559b8)',
    '--brand-glint':'#3559b8'
  },
  uga: {
    '--heading-gradient':'linear-gradient(115deg,#fffafa 12%,#f5dfe3 56%,#e6a6b4)',
    '--signature-gradient':'linear-gradient(110deg,#ffe7ed 7%,#ffadc0 52%,#f57490)',
    '--brand-glint':'var(--uga-red-300)'
  }
};
export const themeTokens = {
  night: { ...colorPrimitives, ...typography.night, '--media-paper':'var(--neutral-0)', '--on-artwork':'var(--neutral-50)', '--artwork-bg':'#0d2038', '--ink':'var(--neutral-50)', '--muted':'var(--neutral-400)', '--paper':'var(--neutral-900)', '--surface-raised':'var(--neutral-800)', '--surface-header':'var(--neutral-950)', '--line':'var(--neutral-700)', '--focus':'var(--citron-300)', '--control-line':'var(--neutral-500)', '--secondary-ink':'var(--neutral-400)', '--accent-solid':'var(--citron-300)', '--accent-hover':'var(--citron-400)', '--accent-ink':'var(--citron-950)', '--accent-text':'var(--citron-300)', '--accent-border':'var(--citron-300)', '--accent-soft':'#29351d', '--accent-halo':'#d9f36a30', '--accent-halo-peak':'#d9f36a80', '--ambient-one':'var(--ambient-blue)', '--ambient-two':'var(--ambient-cyan)' },
  day: { ...colorPrimitives, ...typography.day, '--media-paper':'var(--neutral-0)', '--on-artwork':'var(--neutral-50)', '--artwork-bg':'#0d2038', '--ink':'var(--neutral-850)', '--muted':'var(--neutral-600)', '--paper':'var(--neutral-100)', '--surface-raised':'#ffffff', '--surface-header':'var(--neutral-100)', '--line':'#c3cfde', '--focus':'var(--citron-800)', '--control-line':'#71829b', '--secondary-ink':'var(--neutral-600)', '--accent-solid':'var(--citron-300)', '--accent-hover':'var(--citron-400)', '--accent-ink':'var(--citron-950)', '--accent-text':'var(--citron-800)', '--accent-border':'var(--citron-800)', '--accent-soft':'#eaf0d2', '--accent-halo':'#3b460030', '--accent-halo-peak':'#3b460080', '--ambient-one':'var(--ambient-blue)', '--ambient-two':'var(--ambient-cyan)' },
  uga: {
    ...ugaColors,
    ...typography.uga,
    '--media-paper':'var(--uga-white)', '--on-artwork':'var(--uga-white)',
    '--artwork-bg':'var(--uga-black-700)', '--ink':'var(--uga-white)', '--muted':'var(--uga-gray-200)',
    '--paper':'var(--uga-black-900)', '--surface-raised':'var(--uga-black-800)',
    '--surface-header':'var(--uga-black)', '--line':'var(--uga-gray-700)',
    '--focus':'var(--uga-red-300)', '--control-line':'var(--uga-gray-500)',
    '--secondary-ink':'var(--uga-gray-200)', '--accent-solid':'var(--uga-red)',
    '--accent-hover':'var(--uga-red-700)', '--accent-ink':'var(--uga-white)',
    '--accent-text':'var(--uga-red-300)', '--accent-border':'var(--uga-red-300)',
    '--accent-soft':'var(--uga-red-950)', '--accent-halo':'#ba0c2f38', '--accent-halo-peak':'#ff9eb282',
    '--ambient-one':'var(--uga-red)', '--ambient-two':'var(--uga-red-800)'
  }
};
export const themeClasses = { night:'theme-night', day:'theme-day', uga:'theme-night theme-uga' };
export const normalizeTheme = value => value === 'night' || value === 'day' ? value : 'uga';
export const sectionTokens = {
  paper: { '--section-paper':'#e8eef7', '--section-ink':'#132238', '--section-muted':'#465a73', '--section-line':'#a4b3c8', '--section-focus':'#3b4600', '--section-accent':'#3b4600', '--section-heading-shade':'#3559b8' },
  contact: { '--section-paper':'#234edb', '--section-ink':'#ffffff', '--section-muted':'#e5ecff', '--section-line':'#b6c8ff', '--section-focus':'#ffffff', '--section-accent':'#d9f36a', '--section-heading-shade':'#d3dfff' }
};
export const ugaSectionTokens = {
  paper: {
    '--section-paper':'#f7f3f4', '--section-ink':'#201b1e', '--section-muted':'#50464c',
    '--section-line':'#b6a8ae', '--section-focus':'#820c27', '--section-accent':'#9e0827', '--section-heading-shade':'#9e0827'
  },
  contact: {
    '--section-paper':'#641024', '--section-ink':'#ffffff', '--section-muted':'#ffd6df',
    '--section-line':'#ff9eb2', '--section-focus':'#ffffff', '--section-accent':'#ffd6df', '--section-heading-shade':'#ff9eb2'
  }
};
export const gradientProfiles = {
  night: { cool:[.16,.12], silver:[.07,.05], cut:[.16,.085], contact:[.24,.14], feature:[.32,.18] },
  day: { cool:[.12,.09], silver:[.07,.05], cut:[.12,.07], contact:[.2,.12], feature:[.32,.18] },
  uga: { cool:[.22,.17], silver:[.045,.035], cut:[.21,.12], contact:[.24,.12], feature:[.31,.18] }
};
export function resolveToken(tokens,name) {
  let value=tokens[name]; const seen=new Set();
  while(typeof value==='string' && value.startsWith('var(')) {
    const key=value.slice(4,-1);if(seen.has(key))throw new Error('Circular color token');seen.add(key);value=tokens[key];
  }
  return value;
}
