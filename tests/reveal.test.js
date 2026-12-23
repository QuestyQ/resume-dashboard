import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

const motionBlocks = [...css.matchAll(/@media \(prefers-reduced-motion: no-preference\) \{([\s\S]*?)\n\}/g)].map((m) => m[1]);
const cssOutsideMotion = css.replace(/@media \(prefers-reduced-motion: no-preference\) \{[\s\S]*?\n\}/g, '');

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
