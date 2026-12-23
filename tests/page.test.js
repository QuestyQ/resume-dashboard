import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const withoutScripts = html.replace(/<script[\s\S]*?<\/script>/g, '');
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));

test('navigation reaches every main section', () => {
  const nav = html.match(/<nav\b[\s\S]*?<\/nav>/)?.[0] ?? '';
  for (const section of ['projects', 'experience', 'skills', 'contact']) {
    assert.ok(nav.includes(`href="#${section}"`), `nav is missing #${section}`);
    assert.ok(ids.has(section), `no element with id="${section}"`);
  }
});

test('every in-page link has a target', () => {
  for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ids.has(target), `href="#${target}" has no matching id`);
  }
});

test('hero offers the two main actions', () => {
  const hero = html.match(/<header\b[^>]*class="[^"]*hero[\s\S]*?<\/header>/)?.[0] ?? '';
  assert.ok(hero.includes('View projects'), 'missing "View projects"');
  assert.ok(hero.includes('Get in touch'), 'missing "Get in touch"');
});

test('every image file exists', () => {
  for (const [, src] of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) {
    assert.ok(existsSync(new URL(`../${src}`, import.meta.url)), `missing image file: ${src}`);
  }
});

test('contact section offers email, LinkedIn and GitHub', () => {
  const contact = html.match(/<section\b[^>]*id="contact"[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.match(contact, /href="mailto:/);
  assert.ok(contact.includes('linkedin.com/in/saisripalg'), 'missing LinkedIn');
  assert.ok(contact.includes('github.com/QuestyQ'), 'missing GitHub');
});

test('never contains a phone number', () => {
  // SVG path data (d="...") is drawing instructions, never text, and is full of digit runs.
  const readable = withoutScripts.replace(/\sd="[^"]*"/g, '');
  assert.doesNotMatch(readable, /\+?\d[\d\s-]{8,}\d/);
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
