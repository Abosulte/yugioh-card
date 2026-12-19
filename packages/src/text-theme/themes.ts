export type GradientThemeName = 'silver' | 'gold' | 'platinum';

export interface GradientThemeStyle {
  color1: string;
  color2: string;
  strokeAlpha: number;
  strokeWidthRate: number;
  innerShadow: {
    color: string;
    blurRate: number;
    offsetXRate: number;
    offsetYRate: number;
  };
}

interface GradientThemeDefinition {
  color1: string;
  color2: string;
  strokeAlpha: number;
  strokeWidthRate: number;
  innerShadow: GradientThemeStyle['innerShadow'];
  fullArt: { color1: string; color2: string; strokeAlpha: number };
  languages?: Record<string, { strokeAlpha?: number; strokeWidthRate?: number }>;
}

const baseTheme = {
  strokeAlpha: 0.2,
  strokeWidthRate: 0.025,
  innerShadow: { color: 'rgba(0, 0, 0, 0.3)', blurRate: 0.005, offsetXRate: 0.015, offsetYRate: 0.015 },
  fullArt: { color1: '#e0e0c0', color2: '#ffffff', strokeAlpha: 0.5 },
  languages: { en: { strokeAlpha: 0.1, strokeWidthRate: 0.015 } },
};

export const gradientThemes: Record<GradientThemeName, GradientThemeDefinition> = {
  silver: { ...baseTheme, color1: '#c0c0c0', color2: '#ffffff' },
  gold: { ...baseTheme, color1: '#ffd700', color2: '#fff000' },
  platinum: { ...baseTheme, color1: '#999999', color2: '#ffffff' },
};

export interface GradientOptions {
  gradient: boolean | null;
  gradientTheme: string;
  gradientFullArt: boolean;
  gradientLanguage: string;
  gradientColor1: string | null;
  gradientColor2: string | null;
  gradientStrokeAlpha: number | null;
  gradientStrokeWidthRate: number | null;
}

/** 解析卡名渐变样式：显式 gradient: false 关闭，其余由主题、出框或显式颜色参数决定是否启用。 */
export const resolveGradientStyle = (options: GradientOptions): GradientThemeStyle | null => {
  if (options.gradient === false) return null;
  const overrides = [options.gradientColor1, options.gradientColor2, options.gradientStrokeAlpha, options.gradientStrokeWidthRate];
  const theme = Object.hasOwn(gradientThemes, options.gradientTheme)
    ? gradientThemes[options.gradientTheme as GradientThemeName]
    : options.gradientFullArt || options.gradient || overrides.some(value => value != null) ? gradientThemes.platinum : null;
  if (!theme) return null;
  // 语言变体最后应用，保证英文的细描边在出框模式下也生效。
  const style = { ...theme, ...(options.gradientFullArt ? theme.fullArt : {}), ...theme.languages?.[options.gradientLanguage] };
  return {
    color1: options.gradientColor1 ?? style.color1,
    color2: options.gradientColor2 ?? style.color2,
    strokeAlpha: options.gradientStrokeAlpha ?? style.strokeAlpha,
    strokeWidthRate: options.gradientStrokeWidthRate ?? style.strokeWidthRate,
    innerShadow: style.innerShadow,
  };
};
