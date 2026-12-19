import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { useCanvas } from 'leafer-unified';
import skia from 'skia-canvas';
import { YugiohCard } from '../index.ts';

const resourcePath = path.resolve('src/assets/yugioh-card');
useCanvas('skia', skia);

const tempDir = mkdtempSync(join(tmpdir(), 'yugioh-fullart-'));
test.after(() => rmSync(tempDir, { recursive: true, force: true }));

const makeArtwork = (name, width, height) => {
  const file = join(tempDir, name);
  const canvas = new skia.Canvas(width, height);
  const context = canvas.getContext('2d');
  context.fillStyle = '#446688';
  context.fillRect(0, 0, width, height);
  context.fillStyle = '#ffeeaa';
  context.fillRect(width * 0.25, height * 0.25, width * 0.5, height * 0.5);
  writeFileSync(file, canvas.toBufferSync('png'));
  return file;
};

const makeCard = (t, data = {}) => {
  const card = new YugiohCard({
    resourcePath,
    skia,
    data: { renderScale: 0.12, language: 'sc', name: 'Test Card', cardText: 'Sample text', ...data },
  });
  t.after(() => card.leafer.destroy(true));
  return card;
};

test('prepareLayout measures the artwork before deciding the card geometry', t => {
  const card = makeCard(t);
  card.data.artwork = 'fake-artwork';
  const fakeImages = (status, width, height, error = null) => ({
    sync() {},
    records: new Map([['fake-artwork', { status, image: { width, height }, error }]]),
  });

  assert.equal(card.prepareLayout(fakeImages('loading', 0, 0)), false);

  assert.equal(card.prepareLayout(fakeImages('loaded', 813, 1185)), true);
  assert.ok(Math.abs(card.artworkAspectRatio - 813 / 1185) < 1e-9);
  assert.equal(card.fullArt, true);
  assert.equal(card.isSpecialImageMask, false);

  assert.equal(card.prepareLayout(fakeImages('loaded', 533, 533)), true);
  assert.equal(card.isSpecialImageMask, true);
  assert.equal(card.fullArt, false);

  assert.equal(card.prepareLayout(fakeImages('loaded', 624, 624)), true);
  assert.equal(card.isSpecialImageMask, false);
  assert.equal(card.fullArt, false);

  const error = new Error('artwork failed');
  assert.throws(() => card.prepareLayout(fakeImages('failed', 0, 0, error)), thrown => thrown === error);
});

test('full-art artworks fill the card and use the dedicated textbox', async t => {
  const card = makeCard(t, { artwork: makeArtwork('fullart.png', 813, 1185) });
  await card.ready;

  assert.equal(card.fullArt, true);
  assert.equal(card.artworkNode.width, 1394);
  assert.equal(card.artworkNode.height, 2031);
  assert.equal(card.artworkNode.x, 0);
  assert.equal(card.artworkNode.y, 0);
  assert.equal(card.artworkNode.zIndex, 1);
  assert.equal(card.fullArtTextboxNode.visible, true);
  assert.match(card.fullArtTextboxNode.url, /card-textbox-fullart\.png$/);
  assert.equal(card.fullArtTextboxNode.x, 76);
  assert.equal(card.fullArtTextboxNode.y, 1490);
  assert.equal(card.fullArtTextboxNode.zIndex, 20);
  assert.equal(card.artworkMaskNode?.visible ?? false, false);

  // 切换回普通卡图：布局与可见性都恢复，不残留出框文本框。
  card.setData({ artwork: makeArtwork('normal.png', 624, 624) });
  await card.ready;
  assert.equal(card.fullArt, false);
  assert.equal(card.artworkNode.width, 1054);
  assert.equal(card.artworkNode.height, 1054);
  assert.equal(card.artworkNode.x, 170);
  assert.equal(card.artworkNode.y, 375);
  assert.equal(card.artworkNode.zIndex, 10);
  assert.equal(card.artworkMaskNode.visible, true);
  assert.equal(card.fullArtTextboxNode.visible, false);

  // 显式覆盖优先于按宽高比自动判定。
  card.setData({ fullArt: true });
  await card.ready;
  assert.equal(card.artworkNode.width, 1394);
  card.setData({ fullArt: false });
  await card.ready;
  assert.equal(card.artworkNode.width, 1054);
});

test('533×533 artwork renders above the artwork mask at its own size', async t => {
  const card = makeCard(t, { artwork: makeArtwork('special.png', 533, 533) });
  await card.ready;

  assert.equal(card.fullArt, false);
  assert.equal(card.isSpecialImageMask, true);
  assert.equal(card.artworkNode.width, 1097);
  assert.equal(card.artworkNode.height, 1097);
  assert.equal(card.artworkNode.x, 148);
  assert.equal(card.artworkNode.y, 354);
  assert.equal(card.artworkNode.zIndex, 21);
  assert.equal(card.artworkMaskNode.visible, true);
});

test('pendulum artwork has separate boxes for landscape and portrait illustrations', async t => {
  const pendulum = {
    cardLayout: 'pendulum',
    pendulumFrame: 'normal-pendulum',
    pendulumScale: 1,
    level: 1,
    attribute: 'dark',
    monsterTypeLine: '魔法师族/灵摆',
  };

  const landscape = makeCard(t, { ...pendulum, artwork: makeArtwork('pendulum-landscape.png', 712, 528) });
  await landscape.ready;
  assert.equal(landscape.fullArt, false);
  assert.equal(landscape.artworkNode.width, 1205);
  assert.equal(landscape.artworkNode.height, 898);
  assert.equal(landscape.artworkNode.x, 94);
  assert.equal(landscape.artworkNode.y, 364);

  const portrait = makeCard(t, { ...pendulum, artwork: makeArtwork('pendulum-portrait.png', 712, 908) });
  await portrait.ready;
  assert.equal(portrait.fullArt, false);
  assert.equal(portrait.artworkNode.width, 1205);
  assert.equal(portrait.artworkNode.height, 1535);
  assert.equal(portrait.artworkNode.x, 94);
  assert.equal(portrait.artworkNode.y, 364);
});

test('full-art cards apply the full-art name gradient and keep theme overrides working', async t => {
  const card = makeCard(t, { artwork: makeArtwork('name-fullart.png', 813, 1185), name: 'Full Art' });
  await card.ready;

  let leaf = card.nameNode.rubyList[0].rubyNode;
  assert.equal(leaf.fill.type, 'linear');
  assert.equal(leaf.stroke, 'rgba(0, 0, 0, 0.5)');

  card.setData({ fullArt: false, nameGradientTheme: 'gold' });
  await card.ready;
  leaf = card.nameNode.rubyList[0].rubyNode;
  assert.equal(leaf.fill.stops[0].color, '#ffd700');
  assert.equal(leaf.stroke, 'rgba(0, 0, 0, 0.2)');

  card.setData({ applyNameGradient: false });
  await card.ready;
  leaf = card.nameNode.rubyList[0].rubyNode;
  assert.notEqual(leaf.fill?.type, 'linear');
});
