import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import { publicApi } from '../services/api';

export const DEFAULT_THEME = {
  primaryColor: '#7C3AED',
  secondaryColor: '#3B82F6',

  buttonStyle: 'gradient',
  buttonColor: '#7C3AED',
  buttonGradientStart: '#9333EA',
  buttonGradientEnd: '#3B82F6',
  buttonGradientAngle: '90deg',
  buttonTextColor: '#FFFFFF',
  buttonRadius: '12px',

  bgType: 'solid',
  bgColor: '#FFFFFF',
  bgGradientStart: '#FAF8FF',
  bgGradientEnd: '#EEF2FF',
  bgGradientAngle: '180deg',
  bgImageUrl: '',
  bgImageOverlay: '#0F172A',
  bgImageOverlayOpacity: 0.45,
  bgImageFixed: false,
  surfaceColor: '#FFFFFF',

  heroBgType: 'mesh',
  heroBgColor: '#FAF8FF',
  heroBgGradientStart: '#F5F3FF',
  heroBgGradientEnd: '#DBEAFE',
  heroBgGradientAngle: '135deg',
  heroBgImageUrl: '',
  heroBgOverlayOpacity: 0.35,

  textColor: '#0F172A',
  textSecondaryColor: '#475569',
  textMutedColor: '#64748B',
  fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
  headingFontFamily: "'Plus Jakarta Sans', 'Space Grotesk', 'Inter', sans-serif",
  fontScale: 'standard',

  defaultMode: 'light',
  logoUrl: '',
  faviconUrl: '',
  siteName: 'EventVibe Hub',
  brandTagline: 'The ultimate gathering for creatives, builders, and visionaries.',
  contactEmail: 'contact@vibe2026.in',
  contactPhone: '+91 98200 12345',
  socialLinks: {
    instagram: 'https://instagram.com',
    twitter: 'https://twitter.com',
    linkedin: 'https://linkedin.com',
  },
  seo: {
    title: 'VIBE 2026 — The Future of Digital Design',
    description: 'The ultimate gathering for creatives, builders, and visionaries.',
    ogImage: '/images/hero-wave.png',
  },
};

const ThemeContext = createContext({
  theme: DEFAULT_THEME,
  mode: 'light',
  toggleMode: () => {},
  applyThemeTokens: () => {},
  refreshTheme: () => {},
});

function adjustHex(hex, amount) {
  if (!hex || !hex.startsWith('#') || (hex.length !== 7 && hex.length !== 4)) return hex;
  let c = hex.slice(1);
  if (c.length === 3) {
    c = c
      .split('')
      .map((ch) => ch + ch)
      .join('');
  }
  const num = parseInt(c, 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0x0000ff) + amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function hexToRgba(hex, alpha = 0.45) {
  if (!hex || !hex.startsWith('#')) return `rgba(15, 23, 42, ${alpha})`;
  let c = hex.slice(1);
  if (c.length === 3) {
    c = c
      .split('')
      .map((ch) => ch + ch)
      .join('');
  }
  const num = parseInt(c, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function buildGradient(start, end, angle = '135deg') {
  if (angle === 'radial') {
    return `radial-gradient(circle at top left, ${start} 0%, ${end} 100%)`;
  }
  return `linear-gradient(${angle}, ${start} 0%, ${end} 100%)`;
}

export function buildSectionStyle(styleConfig = {}) {
  if (!styleConfig || (!styleConfig.bgType && !styleConfig.textColor)) return undefined;
  const style = {};

  if (styleConfig.bgType === 'solid' && styleConfig.bgColor) {
    style.background = styleConfig.bgColor;
  } else if (styleConfig.bgType === 'gradient') {
    style.background = buildGradient(
      styleConfig.bgGradientStart || '#F5F3FF',
      styleConfig.bgGradientEnd || '#DBEAFE',
      styleConfig.bgGradientAngle || '135deg'
    );
  } else if (styleConfig.bgType === 'image' && styleConfig.bgImageUrl) {
    const overlay = hexToRgba(
      styleConfig.bgImageOverlay || '#0F172A',
      styleConfig.bgImageOverlayOpacity ?? 0.45
    );
    style.background = `linear-gradient(${overlay}, ${overlay}), url("${styleConfig.bgImageUrl}") center / cover no-repeat`;
  }

  if (styleConfig.textColor) {
    style['--color-text'] = styleConfig.textColor;
    style['--color-text-secondary'] = styleConfig.textColor;
    style.color = styleConfig.textColor;
  }

  return style;
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(DEFAULT_THEME);
  const [mode, setMode] = useState(() => localStorage.getItem('eventvibe_mode') || 'light');

  const applyThemeTokens = useCallback((settings, overrideMode) => {
    const merged = { ...DEFAULT_THEME, ...settings };
    const root = document.documentElement;
    const activeMode =
      overrideMode || localStorage.getItem('eventvibe_mode') || merged.defaultMode || 'light';

    root.setAttribute('data-theme', activeMode);

    const primary = merged.primaryColor || DEFAULT_THEME.primaryColor;
    const secondary = merged.secondaryColor || DEFAULT_THEME.secondaryColor;

    root.style.setProperty('--color-primary', primary);
    root.style.setProperty('--color-primary-hover', adjustHex(primary, -18));
    root.style.setProperty('--color-secondary', secondary);

    // 1. Button Tokens (Solid Solo Color vs Gradient)
    const btnStyle = merged.buttonStyle || 'gradient';
    const btnSolid = merged.buttonColor || primary;
    const btnStart = merged.buttonGradientStart || primary;
    const btnEnd = merged.buttonGradientEnd || secondary;
    const btnAngle = merged.buttonGradientAngle || '90deg';
    const btnText = merged.buttonTextColor || '#FFFFFF';

    if (btnStyle === 'solid') {
      root.style.setProperty('--button-bg', btnSolid);
      root.style.setProperty('--button-bg-hover', adjustHex(btnSolid, -18));
      root.style.setProperty('--gradient-brand', btnSolid);
      root.style.setProperty('--gradient-brand-hover', adjustHex(btnSolid, -18));
      root.style.setProperty('--gradient-razorpay', btnSolid);
    } else {
      const grad = buildGradient(btnStart, btnEnd, btnAngle);
      const gradHover = buildGradient(adjustHex(btnStart, -16), adjustHex(btnEnd, -16), btnAngle);
      root.style.setProperty('--button-bg', grad);
      root.style.setProperty('--button-bg-hover', gradHover);
      root.style.setProperty('--gradient-brand', grad);
      root.style.setProperty('--gradient-brand-hover', gradHover);
      root.style.setProperty(
        '--gradient-razorpay',
        buildGradient(btnEnd, btnStart, btnAngle)
      );
    }
    root.style.setProperty('--button-text', btnText);
    if (merged.buttonRadius) {
      root.style.setProperty('--button-radius', merged.buttonRadius);
    }

    // 2. Global Page Background (Solid Color vs Gradient vs Image)
    if (activeMode === 'light') {
      if (merged.bgType === 'gradient') {
        root.style.setProperty(
          '--page-bg',
          buildGradient(
            merged.bgGradientStart || '#FAF8FF',
            merged.bgGradientEnd || '#EEF2FF',
            merged.bgGradientAngle || '180deg'
          )
        );
        root.style.setProperty('--color-bg', merged.bgGradientStart || '#FAF8FF');
      } else if (merged.bgType === 'image' && merged.bgImageUrl) {
        const overlay = hexToRgba(
          merged.bgImageOverlay || '#0F172A',
          merged.bgImageOverlayOpacity ?? 0.45
        );
        root.style.setProperty(
          '--page-bg',
          `linear-gradient(${overlay}, ${overlay}), url("${merged.bgImageUrl}") center / cover no-repeat`
        );
        root.style.setProperty(
          '--page-bg-attachment',
          merged.bgImageFixed ? 'fixed' : 'scroll'
        );
      } else {
        const solidBg = merged.bgColor || '#FFFFFF';
        root.style.setProperty('--page-bg', solidBg);
        root.style.setProperty('--color-bg', solidBg);
        root.style.setProperty('--page-bg-attachment', 'scroll');
      }

      if (merged.surfaceColor) {
        root.style.setProperty('--color-surface', merged.surfaceColor);
      }
      if (merged.textColor) {
        root.style.setProperty('--color-text', merged.textColor);
      }
      if (merged.textSecondaryColor) {
        root.style.setProperty('--color-text-secondary', merged.textSecondaryColor);
      }
      if (merged.textMutedColor) {
        root.style.setProperty('--color-text-muted', merged.textMutedColor);
      }
    } else {
      // Let dark mode tokens remain cleanly legible unless user explicitly set image/gradient
      root.style.removeProperty('--color-bg');
      root.style.removeProperty('--color-surface');
      root.style.removeProperty('--color-text');
      root.style.removeProperty('--color-text-secondary');
      root.style.removeProperty('--color-text-muted');
      if (merged.bgType === 'image' && merged.bgImageUrl) {
        const overlay = hexToRgba(
          merged.bgImageOverlay || '#0F172A',
          Math.max(0.55, merged.bgImageOverlayOpacity ?? 0.55)
        );
        root.style.setProperty(
          '--page-bg',
          `linear-gradient(${overlay}, ${overlay}), url("${merged.bgImageUrl}") center / cover no-repeat`
        );
      } else {
        root.style.setProperty('--page-bg', '#0b0f19');
      }
    }

    // 3. Hero Section Background (Mesh vs Solid vs Gradient vs Image)
    if (merged.heroBgType === 'solid') {
      root.style.setProperty('--hero-bg', merged.heroBgColor || '#FAF8FF');
    } else if (merged.heroBgType === 'gradient') {
      root.style.setProperty(
        '--hero-bg',
        buildGradient(
          merged.heroBgGradientStart || '#F5F3FF',
          merged.heroBgGradientEnd || '#DBEAFE',
          merged.heroBgGradientAngle || '135deg'
        )
      );
    } else if (merged.heroBgType === 'image' && merged.heroBgImageUrl) {
      const heroOverlay = hexToRgba('#0F172A', merged.heroBgOverlayOpacity ?? 0.35);
      root.style.setProperty(
        '--hero-bg',
        `linear-gradient(${heroOverlay}, ${heroOverlay}), url("${merged.heroBgImageUrl}") center / cover no-repeat`
      );
    } else {
      root.style.setProperty('--hero-bg', 'var(--gradient-hero-mesh)');
    }

    // 4. Typography & Scale
    if (merged.fontFamily) {
      root.style.setProperty('--font-family-sans', merged.fontFamily);
    }
    if (merged.headingFontFamily || merged.fontFamily) {
      root.style.setProperty(
        '--font-family-display',
        merged.headingFontFamily || merged.fontFamily
      );
    }
    const scaleMap = { compact: '15px', standard: '16px', large: '17.5px' };
    root.style.fontSize = scaleMap[merged.fontScale] || '16px';

    // 5. Favicon
    if (merged.faviconUrl) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = merged.faviconUrl;
    }

    setMode(activeMode);
    setTheme(merged);
  }, []);

  const refreshTheme = useCallback(async () => {
    try {
      const { data } = await publicApi.getTheme();
      if (data?.data) {
        applyThemeTokens(data.data);
      } else {
        applyThemeTokens(DEFAULT_THEME);
      }
    } catch {
      applyThemeTokens(DEFAULT_THEME);
    }
  }, [applyThemeTokens]);

  useEffect(() => {
    refreshTheme();
  }, [refreshTheme]);

  const toggleMode = useCallback(() => {
    setMode((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('eventvibe_mode', next);
      applyThemeTokens(theme, next);
      return next;
    });
  }, [applyThemeTokens, theme]);

  return (
    <ThemeContext.Provider value={{ theme, mode, toggleMode, applyThemeTokens, refreshTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

ThemeProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export function useTheme() {
  return useContext(ThemeContext);
}

export default ThemeContext;
