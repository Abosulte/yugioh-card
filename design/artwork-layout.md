# 卡图布局与卡名渐变主题

本文说明现代 OCG 卡（[YugiohCard](../packages/src/yugioh-card/index.ts)）按卡图尺寸自动切换的布局，以及卡名的渐变主题（[text-theme](../packages/src/text-theme/themes.ts)）。设计坐标均基于 1394×2031 画布。

## 卡图尺寸检测

`prepareLayout(images, retry)` 在绘制前读取卡图原始尺寸，写入 `measuredArtworkAspectRatio` 与 `isSpecialImageMask`，并返回图片是否已就绪（详见[卡片就绪](card-ready.md#2-一轮更新经过哪些代码)）。

- 图片由 [CardImages](../packages/src/card/resources.ts) 统一加载与缓存，尺寸检测与绘制共用同一记录，不重复解码。
- 图片加载失败时抛出记录上的错误；`533×533` 以外的尺寸只影响宽高比。

## 卡图模式

| 条件 | 尺寸与位置 | 层级 | 说明 |
| --- | --- | --- | --- |
| `fullArt`（默认宽高比 < 0.7） | 1394×2031 @ (0, 0) | 1（卡框之上、其余元素之下） | 不绘制卡图蒙版与连接箭头；圆角跟随 `roundCorners`；改用半透明文本框贴图 |
| `isSpecialImageMask`（原图恰为 533×533，且非出框） | 1097×1097 @ (148, 354) | 21（蒙版之上） | 用于自带特殊边框的卡图（如「魔导战士 破坏者」） |
| 灵摆卡，宽高比 > 1 | 1205×898 @ (94, 364) | 10 | 横版裁好的卡图 |
| 灵摆卡，宽高比 ≤ 1 | 1205×1535 @ (94, 364) | 10 | 竖版卡图延伸到半透明灵摆文本框后方 |
| 其余 | 1054×1054 @ (170, 375) | 10 | 普通卡图 |

- `data.fullArt` 为 `null`（默认）时按 `data.artworkAspectRatio ?? measuredArtworkAspectRatio < 0.7` 判定；显式 `true` / `false` 强制开关，`artworkAspectRatio` 可覆盖实测宽高比。
- 出框文本框贴图按 680×986 画布设计（`card-textbox-fullart.png` 606×212、`card-textbox-fullart-pendulum.png` 611×335），在本画布等比放置：普通 1242×435 @ (76, 1490)，灵摆 1253×687 @ (72, 1242)，层级 20。
- 从出框切回普通卡图时，蒙版恢复可见并隐藏文本框；普通切到出框时隐藏蒙版。

## 卡名渐变主题

[resolveGradientStyle](../packages/src/text-theme/themes.ts) 根据字段解析出渐变样式，`CompressText.createGradient()` 应用到正文节点：斜向 5 色标渐变、外描边与内阴影，文字重建后不残留旧样式。

| 字段 | 默认 | 说明 |
| --- | --- | --- |
| `nameGradientTheme` | `''` | `silver` / `gold` / `platinum`；无法识别的值按未指定处理 |
| `applyNameGradient` | `null` | `false` 强制关闭；`true` 在无有效主题时启用白金预设；`null` 由主题、出框或覆盖参数决定 |
| `nameGradientColor1` / `nameGradientColor2` | `null` | 覆盖渐变的两种颜色；任一非空且无主题时也会启用白金预设 |
| `nameGradientStrokeAlpha` | `null` | 覆盖黑色描边的不透明度，支持 `0` |
| `nameGradientStrokeWidthRate` | `null` | 覆盖描边宽度相对最终字号的倍率，支持 `0` |

预设参数（[themes.ts](../packages/src/text-theme/themes.ts)）：

| 主题 | 颜色 | 描边 α / 宽度倍率 |
| --- | --- | --- |
| 基础（银 / 金 / 白金共用） | — | `0.2` / `0.025`，内阴影 `rgba(0, 0, 0, 0.3)`（模糊 0.005、偏移 0.015，均相对字号） |
| 出框变体 | `#e0e0c0` → `#ffffff` | 描边 α `0.5` |
| 英文变体 | 沿用主题 | 描边 α `0.1` / 宽度倍率 `0.015` |

出框卡默认启用出框变体且不受主题或稀有度影响；`applyNameGradient: false` 仍可显式关闭。`YugiohCard` 与 `YugiohSeries2Card` 都支持这些字段。

## 回归测试

- [出框与卡图布局](../packages/src/yugioh-card/__tests__/fullart.test.js)：尺寸检测、出框切换、533×533 蒙版、灵摆两种比例及卡名渐变。
- [渐变主题](../packages/src/text-theme/__tests__/themes.test.js)：预设参数、覆盖优先级、出框/英文变体与样式残留。
- [通用排版](../packages/src/compress-text/__tests__/compress-text.test.js)：渐变节点的描边、内阴影与色标。
