import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { useCanvas } from 'leafer-unified';
import skia from 'skia-canvas';
import { loadFontNode } from '../../utils/index.ts';
import { CompressText } from '../../compress-text/index.ts';
import { gradientThemes } from '../themes.ts';

useCanvas('skia', skia);
loadFontNode(path.resolve('./src/assets/yugioh-card/yugioh/font'), skia);

test('legacy gradient parameters override themes and full-art variants', () => {
  for (const gradientTheme of ['', 'gold']) {
    const instance = new CompressText({
      text: 'ABC', fontFamily: 'Arial', fontSize: 24, gradientTheme,
      gradient: true, gradientFullArt: true, gradientLanguage: 'en',
      gradientColor1: '#123456', gradientColor2: '#abcdef',
      gradientStrokeAlpha: 0, gradientStrokeWidthRate: 0,
    });
    try {
      let leaf = instance.rubyList[0].rubyNode;
      assert.equal(leaf.fill.stops[0].color, '#123456');
      assert.equal(leaf.fill.stops[1].color, '#abcdef');
      assert.equal(leaf.stroke, 'rgba(0, 0, 0, 0)');
      assert.equal(leaf.strokeWidth, 0);
      instance.set({ gradient: false });
      leaf = instance.rubyList[0].rubyNode;
      assert.equal(leaf.fill, 'black');
      assert.ok(!leaf.innerShadow);
      instance.set({
        gradient: null, gradientTheme: '', gradientColor1: null, gradientColor2: null,
        gradientStrokeAlpha: null, gradientStrokeWidthRate: null,
      });
      leaf = instance.rubyList[0].rubyNode;
      assert.equal(leaf.fill.stops[0].color, '#e0e0c0');
      assert.equal(leaf.stroke, 'rgba(0, 0, 0, 0.1)');
    } finally {
      instance.destroy();
    }
  }
});

test('full-art names default to effects without a rarity theme and respect explicit disabling', () => {
  const instance = new CompressText({ text: 'ABC', fontFamily: 'Arial', fontSize: 24, gradientFullArt: true, gradientLanguage: 'sc' });
  try {
    for (const gradientTheme of ['', 'silver', 'gold', 'platinum']) {
      instance.set({ gradientTheme, gradient: null });
      let leaf = instance.rubyList[0].rubyNode;
      assert.deepEqual(leaf.fill.stops.map(stop => stop.color), ['#e0e0c0', '#ffffff', '#ffffff', '#e0e0c0', '#ffffff']);
      assert.equal(leaf.stroke, 'rgba(0, 0, 0, 0.5)');
      assert.ok(leaf.innerShadow);
      instance.set({ gradient: false });
      leaf = instance.rubyList[0].rubyNode;
      assert.equal(leaf.fill, 'black');
      assert.ok(!leaf.stroke);
      assert.ok(!leaf.innerShadow);
    }
    instance.set({ gradientTheme: '', gradient: null, gradientFullArt: false });
    const leaf = instance.rubyList[0].rubyNode;
    assert.equal(leaf.fill, 'black');
    assert.ok(!leaf.stroke);
    assert.ok(!leaf.innerShadow);
  } finally {
    instance.destroy();
  }
});

test('preset themes retain normal, full-art and English styles', () => {
  const before = structuredClone(gradientThemes);
  for (const [gradientTheme, color1, color2] of [
    ['silver', '#c0c0c0', '#ffffff'], ['gold', '#ffd700', '#fff000'], ['platinum', '#999999', '#ffffff'],
  ]) {
    for (const gradientFullArt of [false, true]) {
      for (const gradientLanguage of ['jp', 'en']) {
        const instance = new CompressText({ text: 'ABC', fontFamily: 'Arial', fontSize: 24, gradientTheme, gradientFullArt, gradientLanguage });
        try {
          const leaf = instance.rubyList[0].rubyNode;
          assert.deepEqual(leaf.fill.stops.map(stop => stop.color), gradientFullArt
            ? ['#e0e0c0', '#ffffff', '#ffffff', '#e0e0c0', '#ffffff']
            : [color1, color2, color2, color1, color2]);
          assert.equal(leaf.stroke, `rgba(0, 0, 0, ${gradientLanguage === 'en' ? 0.1 : gradientFullArt ? 0.5 : 0.2})`);
          assert.equal(leaf.strokeWidth, 24 * (gradientLanguage === 'en' ? 0.015 : 0.025));
          assert.ok(leaf.innerShadow);
        } finally {
          instance.destroy();
        }
      }
    }
  }
  assert.deepEqual(gradientThemes, before);
});

test('theme changes, disabling and subsequent layouts leave no stale styles', () => {
  const instance = new CompressText({ text: 'ABC', fontFamily: 'Arial', color: '#123456', gradientTheme: 'gold' });
  try {
    instance.set({ gradientTheme: 'silver', gradientFullArt: true, gradientLanguage: 'en' });
    assert.equal(instance.rubyList[0].rubyNode.stroke, 'rgba(0, 0, 0, 0.1)');
    assert.equal(instance.rubyList[0].rubyNode.fill.stops[0].color, '#e0e0c0');
    for (const gradientTheme of ['', 'unknown', 'toString', undefined]) {
      instance.set({ gradientTheme, gradientFullArt: false });
      const leaf = instance.rubyList[0].rubyNode;
      assert.equal(leaf.fill, '#123456');
      assert.ok(!leaf.stroke);
      assert.ok(!leaf.innerShadow);
    }
  } finally {
    instance.destroy();
  }
});
