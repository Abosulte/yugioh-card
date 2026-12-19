<h1 align="center">🎉 游戏王卡片 - Yugioh Card 🎉</h1>

<div align="center">
  <p>简体中文 | <a href="./README.en.md">English</a></p>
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

<p align="center">一个基于 LeaferJS、使用 Canvas 渲染游戏王卡片的工具</p>

<p align="center">
  <img src="docs/public/banner.webp">
</p>

目前有 5 种卡片：🚀🚀🚀🚀🚀

- 1️⃣ 游戏王
- 2️⃣ 超速决斗
- 3️⃣ 游戏王卡背
- 4️⃣ 场地中心卡
- 5️⃣ 游戏王 2 期

## 相对上游的修改

本分叉基于上游 `39fb02a`（2.0.0-beta.7），当前新增以下能力（说明见 [卡图布局与卡名渐变主题](design/artwork-layout.md)）：

- **出框卡**：卡图宽高比小于 0.7 时自动铺满整卡，不绘制卡图蒙版和连接箭头，改用 `card-textbox-fullart*.png` 半透明文本框；`fullArt` 可显式开关，`artworkAspectRatio` 可覆盖宽高比。
- **533×533 特殊卡图**：非出框时按原尺寸绘制在卡图蒙版上方。
- **灵摆卡图**：横版 1205×898，竖版 1205×1535 并延伸到半透明灵摆文本框后方。
- **卡名渐变主题**：`nameGradientTheme: 'silver' | 'gold' | 'platinum'`，含描边与内阴影；出框卡默认浅金白渐变，英文变体细描边；`applyNameGradient`、`nameGradientColor1/2`、`nameGradientStrokeAlpha`、`nameGradientStrokeWidthRate` 可覆盖。
- **尺寸检测时机**：`CardReadiness` 支持 `prepareLayout()`，Node 等卡图尺寸确定后再排版，浏览器先预览。

## 🫡 特别感谢

- [LeaferJS](https://www.leaferjs.com/) 提供的强大图形渲染功能
- [白羽幸鳥](https://tieba.baidu.com/home/main?id=tb.1.d6c63ffd.3YV5T6Q9Z7uIeVVhPlo8hg%3Ft%3D1654573649) 提供的高清卡模
- [mercury233/yugioh-card](https://github.com/mercury233/yugioh-card) 提供的出框卡、533×533 特殊卡图、灵摆卡图布局与卡名渐变主题实现，本分叉的相关特性移植自该项目

## 🚩 文档与在线演示

[项目文档](https://kooriookami.github.io/yugioh-card/) · [在线演示](https://kooriookami.github.io/yugioh-card/playground/)

克隆仓库并运行 `pnpm install` 后，可用 `pnpm test:pages` 在本地打开浏览器测试和预览页面。
