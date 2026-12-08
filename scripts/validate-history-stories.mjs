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
const plates = JSON.parse(read('data/knowledge/history-plates.json'));
const sketchExists = name => typeof name === 'string' && /^[a-z-]+$/.test(name) &&
  existsSync(join(root, 'apps/web/public/figures/reading', name + '.svg'));
const isIntegerList = values => Array.isArray(values) && values.length > 0 && values.every(Number.isInteger);
function validateGraphic(graphic, id) {
  switch (graphic.kind) {
    case 'sketch':
      assert(sketchExists(graphic.name), id); break;
    case 'braid':
      assert(Number.isInteger(graphic.strands) && graphic.strands >= 1 && graphic.strands <= 6, id);
      assert(Array.isArray(graphic.word) && graphic.word.every(n => Number.isInteger(n) && n !== 0 && Math.abs(n) < graphic.strands), id); break;
    case 'bars':
      assert(isIntegerList(graphic.values) && graphic.names.length === graphic.values.length && graphic.names.every(Boolean), id);
      assert(graphic.limit === undefined || (graphic.limit >= 1 && graphic.limit >= Math.max(...graphic.values.map(Math.abs))), id); break;
    case 'digits':
      assert(isIntegerList(graphic.numbers) && graphic.numbers.length <= 3 && graphic.numbers.every(n => n >= 0 && n < 1000), id); break;
    case 'walk':
      assert(isIntegerList(graphic.values) && graphic.values.length > 1, id); break;
    default:
      assert(['fibres','mesh','seam','knight','normal','maps','tumble','lace','cut'].includes(graphic.kind), id);
      assert(Number.isInteger(graphic.stage) && graphic.stage >= 0 && graphic.stage <= 2, id);
  }
}
assert.deepEqual(Object.keys(plates).sort(), [...chapterIds].sort(), 'Every chapter needs an illustrated sequence');
for (const name of ['maras-stone.jpg', 'maras-fibres.jpg']) {
  assert(existsSync(join(root, 'apps/web/public/figures/history-archive', name)), name);
}
const paragraphs = new Set();
let count = 0;
for (const chapter of catalog.chapters) {
  const { id, figure, caption, era, title, citations } = chapter;
  assert(title && caption && catalog.eras.some(e => e.id === era), id);
  assert(existsSync(join(root, 'apps/web/public/figures/reading', figure + '.svg')), figure);
  const plate = plates[id];
  assert(plate.title && plate.steps.length === 3 && new Set(plate.steps.map(step => step.title)).size === 3, id);
  assert(plate.closing.caption && sketchExists(plate.closing.sketch), id);
  for (const step of plate.steps) {
    assert(step.title && step.caption, id);
    validateGraphic(step.graphic, id);
  }
  const refs = [...citations, ...(legacy.get(id)?.citations.map(c => c.sourceId) ?? [])];
  assert(refs?.length && refs.every(ref => sources.has(ref)), 'Missing source for ' + id);
  const sections = read(folder + '/' + id + '.md').trim().split(/^## /m).filter(Boolean);
  assert(sections.length >= 4, 'Missing scenes: ' + id);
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
  assert(length >= 1800, 'Short story: ' + id);
  count += length;
}
assert(count >= 100000, 'Less than 100,000 Han characters of narrative');
console.log(catalog.chapters.length + ' history stories, ' + count + ' Han characters in the narrative paragraphs.');
