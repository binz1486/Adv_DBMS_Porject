/**
 * useThemeColors — returns a palette object suitable for inline styles.
 * Using this avoids hardcoded hex strings in every component while still
 * supporting inline-style components that cannot use CSS classes.
 */
import { useTheme } from '../App';

export function useThemeColors() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return {
    isDark,

    // ── Surfaces ──────────────────────────────────────────────
    /** Page background */
    bgBase:    isDark ? '#060810'  : '#eef2f7',
    /** Default card / panel background */
    bgSurface: isDark ? '#0d1117'  : '#ffffff',
    /** Nested inner cards */
    bgCard:    isDark ? '#111827'  : '#f4f7fb',
    /** Subtle hover overlay */
    bgHover:   isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)',
    /** Code / terminal background */
    bgCode:    isDark ? '#0a0e1a'  : '#f1f5f9',

    // ── Borders ───────────────────────────────────────────────
    border:      isDark ? '#1f2937'  : '#d1d9e6',
    borderLight: isDark ? '#1e2433'  : '#e2e8f0',
    borderHover: isDark ? '#374151'  : '#94a3b8',

    // ── Text ──────────────────────────────────────────────────
    textPrimary:   isDark ? '#f1f5f9'              : '#0f172a',
    textSecondary: isDark ? '#94a3b8'              : '#334155',
    textMuted:     isDark ? 'rgba(148,163,184,0.7)': '#64748b',
    textDim:       isDark ? 'rgba(255,255,255,0.4)': 'rgba(15,23,42,0.5)',
    textDimmer:    isDark ? 'rgba(255,255,255,0.3)': 'rgba(15,23,42,0.4)',
    textDimmest:   isDark ? 'rgba(255,255,255,0.2)': 'rgba(15,23,42,0.25)',
    textWhite:     isDark ? '#fff'                 : '#0f172a',

    // ── Chart / Recharts ──────────────────────────────────────
    chartGridStroke: isDark ? '#1e2433' : '#e2e8f0',
    tickFill:        isDark ? 'rgba(148,163,184,0.6)' : '#64748b',
    tooltipBg:       isDark ? '#0d1117' : '#ffffff',
    tooltipBorder:   isDark ? '#1e2433' : '#d1d9e6',
    tooltipText:     isDark ? '#e2e8f0' : '#0f172a',

    // ── Separators ────────────────────────────────────────────
    separator: isDark ? '#1f2937' : '#e2e8f0',

    // ── Dismiss / pill buttons ────────────────────────────────
    pillBg:    isDark ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.06)',
    pillBgHov: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.1)',

    // Accent colours are identical in both themes
    green:  '#10b981',
    blue:   '#3b82f6',
    red:    '#ef4444',
    orange: '#f97316',
    yellow: '#eab308',
    purple: '#8b5cf6',
    cyan:   '#06b6d4',
  };
}
