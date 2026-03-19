/**
 * Beyond Identity Machina Design Theme - Spacing & Layout
 */

export const spacing = {
  0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64, 20: 80, 24: 96,
} as const;

export const borderRadius = {
  none: 0, xs: 2, sm: 4, md: 6, lg: 8, xl: 12, '2xl': 16, '3xl': 20, full: 9999,
} as const;

export const shadows = {
  none: 'none',
  xs: '0 1px 2px 0 rgba(18, 18, 18, 0.05)',
  sm: '0 1px 3px 0 rgba(18, 18, 18, 0.1), 0 1px 2px -1px rgba(18, 18, 18, 0.1)',
  md: '0 4px 6px -1px rgba(18, 18, 18, 0.1), 0 2px 4px -2px rgba(18, 18, 18, 0.1)',
  lg: '0 10px 15px -3px rgba(18, 18, 18, 0.1), 0 4px 6px -4px rgba(18, 18, 18, 0.1)',
  xl: '0 20px 25px -5px rgba(18, 18, 18, 0.1), 0 8px 10px -6px rgba(18, 18, 18, 0.1)',
  '2xl': '0 25px 50px -12px rgba(18, 18, 18, 0.25)',
  inner: 'inset 0 2px 4px 0 rgba(18, 18, 18, 0.05)',
  primaryGlow: '0 0 20px rgba(21, 69, 69, 0.3)',
  primaryGlowStrong: '0 0 40px rgba(21, 69, 69, 0.4)',
} as const;

