import test from 'node:test';
import assert from 'node:assert/strict';
import middleware, { wantsMarkdown } from '../middleware.js';

const get = (path, accept) => middleware(new Request('https://melwinrobinson.xyz' + path, { headers: accept ? { accept } : {} }));
const passedThrough = (res) => res.headers.get('x-middleware-next') === '1';

test('home page returns Markdown with Vary: Accept', async () => {
  const res = get('/', 'text/markdown');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /^text\/markdown/);
  assert.match(res.headers.get('vary'), /Accept/);
  assert.ok((await res.text()).startsWith('# Melwin Robinson'));
});
test('home page with an HTML Accept falls through and still varies on Accept', () => {
  const res = get('/', 'text/html,application/xhtml+xml,*/*;q=0.8');
  assert.ok(passedThrough(res));
  assert.match(res.headers.get('vary'), /Accept/);
});
test('unknown path with Markdown Accept is a 404 with a helpful Markdown body', async () => {
  const res = get('/__nope', 'text/markdown');
  assert.equal(res.status, 404);
  assert.match(res.headers.get('content-type'), /^text\/markdown/);
  const body = await res.text();
  assert.ok(body.length >= 20 && body.includes('/llms.txt'));
});
test('/304 behaves like any unknown path', () => {
  assert.equal(get('/304', 'text/markdown').status, 404);
  assert.ok(passedThrough(get('/304', 'text/html')));
});
test('real pages are never turned into 404s', () => {
  for (const p of ['/about', '/contact', '/privacy', '/about/'])
    assert.ok(passedThrough(get(p, 'text/markdown')), p);
});
test('static files fall through', () => {
  for (const p of ['/og-hero.png', '/llms.txt', '/sitemap.xml', '/favicon.ico'])
    assert.ok(passedThrough(get(p, 'text/markdown')), p);
});
test('Accept parsing', () => {
  assert.equal(wantsMarkdown('text/markdown'), true);
  assert.equal(wantsMarkdown('text/html;q=0.9, text/markdown;q=1'), true);
  assert.equal(wantsMarkdown('text/html,*/*;q=0.8'), false);
  assert.equal(wantsMarkdown(null), false);
});
