/**
 * Beyond Identity Machina Design Theme - Color Palette
 * WCAG Level AA Compliant
 */

export const palette = {
  // Primary brand colors - Pine Green
  primary: {
    50: '#E8ECEC',   // Lightest
    100: '#D4DCDC',
    200: '#B9C7C7',
    300: '#A2B5B5',
    400: '#8AA2A2',
    500: '#6D8B8B',
    600: '#507474',  // Light
    700: '#325A5A',
    800: '#154545',  // Main
    900: '#0D2D2D',  // Dark
    main: '#154545',
    light: '#507474',
    dark: '#0D2D2D',
    contrastText: '#FFFFFF',
  },

  // Secondary - Tailwind (soft teal)
  secondary: {
    50: '#F9FDFD',   // Lightest
    100: '#F5FCFC',
    200: '#EBF9F9',
    300: '#D6F2F4',  // Main
    400: '#B8E8EC',
    500: '#9ADDE2',
    600: '#7CD2D9',
    700: '#5EC7D0',
    800: '#40BCC7',
    900: '#2AA1AB',
    main: '#D6F2F4',
    light: '#EBF9F9',
    dark: '#9ADDE2',
    contrastText: '#154545',
  },

  // Success - Greens (WCAG AA compliant)
  success: {
    50: '#E8F5EE',
    100: '#D0EEDE',
    200: '#B1E2C7',
    300: '#7AD4A3',
    400: '#43C67F',
    500: '#0D8043',  // Darkened for 4.5:1 contrast
    600: '#0B6B38',
    700: '#095A2F',
    800: '#074A26',
    900: '#053A1D',
    main: '#0D8043',
    light: '#B1E2C7',
    dark: '#0B6B38',
    contrastText: '#FFFFFF',
  },

  // Warning - Yellows
  warning: {
    50: '#FFFBEB',
    100: '#FFF3CD',
    200: '#FFEAAC',
    300: '#FFE082',
    400: '#FFD54F',
    500: '#FFC107',
    600: '#D4A106',
    700: '#A67F05',
    800: '#806104',
    900: '#5A4503',
    main: '#FFC107',
    light: '#FFEAAC',
    dark: '#D4A106',
    contrastText: '#000000',
  },

  // Error - Danger / Reds
  error: {
    50: '#FFECEC',
    100: '#FFDADA',
    200: '#F0B5B5',
    300: '#E88A8A',
    400: '#E05555',
    500: '#D32222',
    600: '#B01C1C',
    700: '#8D1616',
    800: '#6A1111',
    900: '#4A0C0C',
    main: '#D32222',
    light: '#F0B5B5',
    dark: '#B01C1C',
    contrastText: '#FFFFFF',
  },

  // Info - Cool blue (WCAG AA compliant)
  info: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    200: '#BFDBFE',
    300: '#93C5FD',
    400: '#60A5FA',
    500: '#2563EB',  // Darkened for 4.5:1 contrast
    600: '#1D4ED8',
    700: '#1E40AF',
    800: '#1E3A8A',
    900: '#172554',
    main: '#2563EB',
    light: '#60A5FA',
    dark: '#1D4ED8',
    contrastText: '#FFFFFF',
  },

  // Neutral grays - Pure neutrals
  grey: {
    50: '#FFFFFF',   // White
    100: '#F7F7F7',  // Background
    200: '#EEEEEE',  // Border Light
    300: '#DDDDDD',  // Border
    400: '#BBBBBB',  // Disabled
    500: '#767676',  // Placeholder
    600: '#595959',  // Secondary Text
    700: '#444444',  // Text
    800: '#333333',  // Dark
    900: '#121212',  // Primary Text
  },

  // Background colors
  background: {
    default: '#FFFFFF',
    paper: '#FFFFFF',
    dark: '#121212',
    subtle: '#F7F7F7',
  },

  // Text colors (WCAG AA compliant)
  text: {
    primary: '#121212',    // 17.49:1 on #F7F7F7
    secondary: '#595959',  // 6.54:1 on #F7F7F7
    disabled: '#999999',   // Exempt from WCAG
    hint: '#666666',       // 5.36:1 on #F7F7F7
  },

  // Divider
  divider: 'rgba(18, 18, 18, 0.12)',

  // Tags & Data Visualization
  tags: {
    tailwind: { background: '#D6F2F4', text: '#444444' },
    aqua: { background: '#CAF6F6', text: '#444444' },
    gray: { background: '#EEEEEE', text: '#444444' },
    yellow: { background: '#FFF2AC', text: '#444444' },
    green: { background: '#D0F0A8', text: '#444444' },
    blue: { background: '#D0E6FF', text: '#444444' },
    orange: { background: '#FFD8A9', text: '#444444' },
    pink: { background: '#FECEFF', text: '#444444' },
    red: { background: '#FCCECE', text: '#444444' },
  },

  // Chart colors - refined teal/blue palette
  chart: ['#D6F2F4', '#D0E6FF', '#A8E0E4', '#A8C8F0', '#154545', '#507474'],
  chartSolid: ['#D6F2F4', '#D0E6FF', '#A8E0E4', '#A8C8F0', '#154545', '#507474'],
} as const;

// Alias for light mode palette (same as palette)
export const lightPalette = palette;

