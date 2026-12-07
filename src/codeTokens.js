import Prism from 'prismjs/components/prism-core.js';
import 'prismjs/components/prism-markup.js';
import 'prismjs/components/prism-clike.js';
import 'prismjs/components/prism-javascript.js';
import 'prismjs/components/prism-typescript.js';
import 'prismjs/components/prism-jsx.js';
import 'prismjs/components/prism-tsx.js';
import 'prismjs/components/prism-python.js';
import 'prismjs/components/prism-matlab.js';
import 'prismjs/components/prism-c.js';
import 'prismjs/components/prism-cpp.js';
import 'prismjs/components/prism-json.js';
import 'prismjs/components/prism-bash.js';

// React owns the DOM; Prism is used only as a tokenizer.
Prism.manual = true;

const aliases = {
  js: 'javascript', javascript: 'javascript', ts: 'typescript', typescript: 'typescript', jsx: 'jsx', tsx: 'tsx',
  py: 'python', python: 'python', m: 'matlab', matlab: 'matlab', c: 'c', 'c++': 'cpp', cpp: 'cpp',
  html: 'markup', markup: 'markup', xml: 'markup', svg: 'markup', json: 'json', sh: 'bash', shell: 'bash', bash: 'bash', text: 'text', plaintext: 'text', plain: 'text'
};
export const codeLanguage = value => aliases[typeof value === 'string' ? value.trim().toLowerCase() : ''] || 'text';
const safeClass = value => typeof value === 'string' && /^[a-z0-9_-]+$/i.test(value);
const plainToken = token => typeof token === 'string' ? token : {
  type: safeClass(token.type) ? token.type : 'plain',
  aliases: (Array.isArray(token.alias) ? token.alias : [token.alias]).filter(safeClass),
  content: Array.isArray(token.content) ? token.content.map(plainToken) : plainToken(token.content)
};

// Prism produces data only. React renders the strings/spans; source is never HTML or executable code.
export function tokenizeCode(code, language) {
  const source = typeof code === 'string' ? code : '';
  const grammar = Prism.languages[codeLanguage(language)];
  return grammar ? Prism.tokenize(source, grammar).map(plainToken) : [source];
}
export function tokensText(tokens) {
  if (typeof tokens === 'string') return tokens;
  if (Array.isArray(tokens)) return tokens.map(tokensText).join('');
  return tokensText(tokens.content);
}
