import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './formal-sources.mjs';

const read = name => readFileSync(join(root, name), 'utf8');
const catalog = JSON.parse(read('data/knowledge/history-story-index.json'));
const sources = new Map(JSON.parse(read('data/knowledge/sources.json')).map(work => [work.id, work]));
const legacy = new Map(JSON.parse(read('data/knowledge/iteration-10/knot-history.json')).milestones.map(m => [m.id, m]));
const chapterIds = catalog.chapters.map(chapter => chapter.id);
const folder = 'data/knowledge/history-stories';
assert.equal(new Set(chapterIds).size, chapterIds.length);
assert.deepEqual(readdirSync(join(root, folder)).sort(), chapterIds.map(id => id + '.md').sort());
for (const id of legacy.keys()) assert(chapterIds.includes(id), 'Lost historical permalink: ' + id);
const paragraphs = new Set();
let count = 0;
for (const chapter of catalog.chapters) {
  const { id, figure, caption, era, title, citations } = chapter;
  assert(title && caption && catalog.eras.some(e => e.id === era), id);
  assert(existsSync(join(root, 'apps/web/public/figures/reading', figure + '.svg')), figure);
  const refs = citations.length ? citations : legacy.get(id)?.citations.map(c => c.sourceId);
  assert(refs?.length && refs.every(ref => sources.has(ref)), 'Missing source for ' + id);
  const sections = read(folder + '/' + id + '.md').trim().split(/^## /m).filter(Boolean);
  assert(sections.length >= 3, 'Missing scenes: ' + id);
  let length = 0;
  for (const section of sections) {
    const [heading, ...body] = section.trim().split(/\s*\n\s*\n\s*/);
    assert(heading && body.length >= 2, 'Empty scene in ' + id);
    for (const p of body) {
      assert(!paragraphs.has(p), 'Duplicate paragraph in ' + id);
      assert(!p.includes('](#') && !p.includes('<iframe'), 'Embedded navigation in ' + id);
      paragraphs.add(p);
      length += (p.match(/\p{Script=Han}/gu) ?? []).length;
    }
  }
  assert(length >= 1000, 'Short story: ' + id);
  count += length;
}
assert(count >= 60000, 'Less than 60,000 Han characters of narrative');
console.log(catalog.chapters.length + ' history stories, ' + count + ' Han characters in the narrative paragraphs.');
