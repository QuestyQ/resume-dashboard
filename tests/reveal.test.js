import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

const motionMatches = [...css.matchAll(/@media (?:screen and )?\(prefers-reduced-motion: no-preference\) \{([\s\S]*?)\n\}/g)];
const motionBlocks = motionMatches.map((m) => m[1]);
const cssOutsideMotion = css.replace(/@media (?:screen and )?\(prefers-reduced-motion: no-preference\) \{[\s\S]*?\n\}/g, '');

test('page loads the reveal script', () => {
  assert.match(html, /<script\b[^>]*src="reveal\.js"[^>]*><\/script>/);
});

test('reveal only hides content when JavaScript has run', () => {
  const hiding = motionBlocks.join('\n').match(/[^{}]*\{[^}]*opacity:\s*0[;\s][^}]*\}/g) ?? [];
  assert.ok(hiding.length > 0, 'no hidden reveal state found inside the motion block');
  for (const rule of hiding) {
    assert.match(rule.split('{')[0], /\.js\b/, `hidden state without .js: ${rule.trim()}`);
  }
});

test('nothing is hidden for people who prefer reduced motion', () => {
  assert.doesNotMatch(cssOutsideMotion, /\.reveal[^{]*\{[^}]*opacity:\s*0[;\s]/);
});

test('printing shows everything, even sections not yet scrolled to', () => {
  const hidingBlocks = motionMatches.filter((m) => /opacity:\s*0[;\s]|scaleX\(0\)/.test(m[1]));
  assert.ok(hidingBlocks.length > 0, 'no hiding block found');
  for (const m of hidingBlocks) {
    assert.match(m[0].split('{')[0], /@media screen and /, 'hidden reveal state would apply when printing');
  }
});
