<h1 align="center">🎉 Yu-Gi-Oh! Card - Yugioh Card 🎉</h1>

<div align="center">
  <p><a href="./README.md">简体中文</a> | English</p>
</div>

<p align="center">
  <a href="https://www.npmjs.org/package/yugioh-card">
    <img src="https://img.shields.io/npm/v/yugioh-card.svg">
  </a>
  <a href="https://www.npmjs.org/package/yugioh-card">
    <img src="https://img.shields.io/npm/dt/yugioh-card.svg">
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-yellow.svg">
  </a>
</p>

<p align="center">Render Yu-Gi-Oh! cards on Canvas with LeaferJS</p>

<p align="center">
  <img src="docs/public/banner.webp">
</p>

Currently there are 5 types of cards: 🚀🚀🚀🚀🚀

- 1️⃣ Yu-Gi-Oh!
- 2️⃣ Rush Duel
- 3️⃣ Yu-Gi-Oh! Card Back
- 4️⃣ Field Center Card
- 5️⃣ Yu-Gi-Oh! Series 2

## Changes from upstream

This fork is based on upstream `39fb02a` (2.0.0-beta.7) and adds the following features (see [Artwork layout and name gradient themes](design/artwork-layout.md), in Chinese):

- **Full-art cards**: artworks with aspect ratio below 0.7 fill the whole card, skip the artwork mask and link arrows, and use the semi-transparent `card-textbox-fullart*.png` textbox. `fullArt` forces the mode on or off; `artworkAspectRatio` overrides the detected ratio.
- **533×533 special artworks**: drawn at their own size above the artwork mask when not in full-art mode.
- **Pendulum artworks**: 1205×898 for landscape and 1205×1535 for portrait, the latter extending behind the translucent pendulum textbox.
- **Name gradient themes**: `nameGradientTheme: 'silver' | 'gold' | 'platinum'` with stroke and inner shadow. Full-art cards default to a light gold-white gradient and English variants use a thinner stroke. `applyNameGradient`, `nameGradientColor1/2`, `nameGradientStrokeAlpha` and `nameGradientStrokeWidthRate` override the presets.
- **Artwork measurement timing**: `CardReadiness` supports `prepareLayout()`; Node waits for the artwork size before layout, while browsers preview first.

## 🫡 Special Thanks

- [LeaferJS](https://www.leaferjs.com/) for the powerful graphics rendering capabilities
- [白羽幸鳥](https://tieba.baidu.com/home/main?id=tb.1.d6c63ffd.3YV5T6Q9Z7uIeVVhPlo8hg%3Ft%3D1654573649) for providing high-resolution card templates
- [mercury233/yugioh-card](https://github.com/mercury233/yugioh-card) for the full-art, 533×533 special artwork, pendulum artwork layout and name gradient theme implementations that this fork's related features were ported from

## 🚩 Documentation and Demo

[Documentation](https://kooriookami.github.io/yugioh-card/en/) · [Playground](https://kooriookami.github.io/yugioh-card/en/playground/)

After cloning the repository and running `pnpm install`, use `pnpm test:pages` to open the local browser tests and previews.
