import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const withoutScripts = html.replace(/<script[\s\S]*?<\/script>/g, '');

test('never contains a phone number', () => {
  assert.doesNotMatch(withoutScripts, /\+?\d[\d\s-]{8,}\d/);
  assert.ok(!html.includes('+353'), 'found an Irish phone prefix');
});

test('has the basics for language, mobile and search', () => {
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<meta name="viewport"/);
  assert.match(html, /<meta name="description" content="[^"]+"/);
  assert.match(html, /<title>[^<]*Sripal Gurijala[^<]*<\/title>/);
});

test('links to every project and the live demo', () => {
  for (const url of [
    'github.com/QuestyQ/bello-api',
    'github.com/QuestyQ/novelbite',
    'novelbite.hakunamatatagvs.workers.dev',
    'github.com/QuestyQ/reliable-event-processing-service',
  ]) {
    assert.ok(html.includes(url), `missing link: ${url}`);
  }
});

test('keeps all content in the HTML so it reads without JavaScript', () => {
  for (const text of [
    'bello-api',
    'NovelBite',
    'Reliable event processing service',
    'Edodwaja',
    'Ivy Comptech',
    'University College Dublin',
  ]) {
    assert.ok(withoutScripts.includes(text), `missing text: ${text}`);
  }
});

test('gives every image alt text', () => {
  for (const img of html.match(/<img\b[^>]*>/g) ?? []) {
    assert.match(img, /\balt="[^"]+"/, img);
  }
});

test('opens new tabs safely', () => {
  for (const link of html.match(/<a\b[^>]*target="_blank"[^>]*>/g) ?? []) {
    assert.match(link, /\brel="[^"]*noopener[^"]*"/, link);
  }
});
