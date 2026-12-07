import test from 'node:test';
import assert from 'node:assert/strict';
import { codeLanguage, tokenizeCode, tokensText } from '../src/codeTokens.js';

const samples = {
  html: '<main><h1>Literal &amp; safe</h1></main>\n',
  javascript: 'const message = "hello";\nconsole.log(message);',
  typescript: 'const count: number = 3;\n',
  jsx: 'const view = <button onClick={() => run()}>Run</button>;\n',
  tsx: 'const view: JSX.Element = <button>Run</button>;\n',
  python: 'def torque(force):\n    return force * 2.0\n',
  matlab: 'function y = torque(x)\n    y = x * 2;\nend\n',
  c: '#include <stdio.h>\nint main(void) { return 0; }\n',
  cpp: '#include <vector>\nstd::vector<int> values{1, 2};\n',
  json: '{"name": "source", "enabled": true, "count": 2}\n',
  bash: '#!/bin/bash\necho "$HOME"\n'
};

test('all explicit source grammars tokenize while preserving every source character', () => {
  for (const [language, code] of Object.entries(samples)) {
    const tokens = tokenizeCode(code, language);
    assert.equal(tokensText(tokens), code, language);
    assert.ok(tokens.some(token => typeof token !== 'string'), `${language} has colored token data`);
  }
});

test('nested tokens preserve literal markup, whitespace, Unicode, and line endings', () => {
  const code = '\tconst label = `<script>alert("literal")</script>`;\r\nconst view = <div title="α & β">hello</div>;\r\n';
  const tokens = tokenizeCode(code, 'jsx');
  assert.equal(tokensText(tokens), code);
  const visit = token => {
    if (typeof token === 'string') return;
    if (Array.isArray(token)) return token.forEach(visit);
    assert.match(token.type, /^[a-z0-9_-]+$/i);
    assert.ok(token.aliases.every(alias => /^[a-z0-9_-]+$/i.test(alias)));
    assert.equal(Object.hasOwn(token, 'html'), false);
    assert.equal(Object.hasOwn(token, 'dangerouslySetInnerHTML'), false);
    visit(token.content);
  };
  visit(tokens);
});

test('unknown language and blank content fall back to exact plain text', () => {
  const code = '  <b>literal text</b>\n\n';
  assert.deepEqual(tokenizeCode(code, 'unknown-language'), [code]);
  assert.equal(tokensText(tokenizeCode('', 'python')), '');
  assert.deepEqual(tokenizeCode(null, 'unknown'), ['']);
  assert.equal(codeLanguage(' C++ '), 'cpp');
  assert.equal(codeLanguage('PY'), 'python');
  assert.equal(codeLanguage('shell'), 'bash');
  assert.equal(codeLanguage('not-supported'), 'text');
});
