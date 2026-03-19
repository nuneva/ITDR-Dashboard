import { createTheme } from '@mui/material/styles';
import { palette } from './palette';
import { typography } from './typography';
import { borderRadius, shadows } from './spacing';

const action = {
  active: 'rgba(21, 69, 69, 0.56)',
  hover: 'rgba(21, 69, 69, 0.04)',
  hoverOpacity: 0.04,
  selected: 'rgba(21, 69, 69, 0.08)',
  selectedOpacity: 0.08,
  disabled: 'rgba(21, 69, 69, 0.26)',
  disabledOpacity: 0.38,
  disabledBackground: 'rgba(21, 69, 69, 0.12)',
  focus: 'rgba(21, 69, 69, 0.12)',
  focusOpacity: 0.12,
};

const brandGradient = 'linear-gradient(135deg, #154545 0%, #507474 100%)';

const generateShadows = (): [
  'none', string, string, string, string, string, string, string, string,
  string, string, string, string, string, string, string, string, string,
  string, string, string, string, string, string, string,
] => [
  'none',
  shadows.xs, shadows.sm, shadows.sm, shadows.md, shadows.md, shadows.md,
  shadows.lg, shadows.lg, shadows.lg, shadows.lg,
  shadows.xl, shadows.xl, shadows.xl, shadows.xl, shadows.xl,
  shadows['2xl'], shadows['2xl'], shadows['2xl'], shadows['2xl'], shadows['2xl'],
  shadows['2xl'], shadows['2xl'], shadows['2xl'], shadows['2xl'],
];

const components = {
  MuiCssBaseline: {
    styleOverrides: {
      '*': { boxSizing: 'border-box' },
      html: { WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' },
      body: { margin: 0, padding: 0 },
      '::selection': { backgroundColor: palette.primary[200], color: palette.primary[900] },
    },
  },
  MuiButton: {
    defaultProps: { disableElevation: true },
    styleOverrides: {
      root: {
        borderRadius: borderRadius.md,
        fontWeight: 600,
        textTransform: 'none' as const,
        padding: '10px 20px',
        transition: 'all 0.2s ease-in-out',
        '&:focus-visible': { outline: `2px solid ${palette.primary.main}`, outlineOffset: 2 },
      },
      sizeLarge: { padding: '14px 28px', fontSize: '1rem' },
      sizeSmall: { padding: '6px 16px', fontSize: '0.8125rem' },
      containedPrimary: {
        backgroundColor: palette.primary.main,
        color: palette.primary.contrastText,
        '&:hover': { backgroundColor: palette.primary.dark },
        '&:disabled': { backgroundColor: palette.grey[300], color: palette.grey[500] },
      },
      containedError: {
        backgroundColor: palette.error.main,
        color: palette.error.contrastText,
        '&:hover': { backgroundColor: palette.error.dark },
        '&:disabled': { backgroundColor: palette.grey[300], color: palette.grey[500] },
      },
      outlinedPrimary: {
        backgroundColor: palette.background.paper,
        borderColor: palette.primary.main,
        borderWidth: 1,
        color: palette.primary.main,
        '&:hover': { backgroundColor: palette.primary[50], borderColor: palette.primary.dark, borderWidth: 1 },
        '&:disabled': { backgroundColor: palette.background.paper, borderColor: palette.grey[300], color: palette.grey[400] },
      },
      outlinedError: {
        backgroundColor: palette.background.paper,
        borderColor: palette.error.main,
        borderWidth: 1,
        color: palette.error.main,
        '&:hover': { backgroundColor: palette.error[50], borderColor: palette.error.dark, borderWidth: 1 },
        '&:disabled': { backgroundColor: palette.background.paper, borderColor: palette.grey[300], color: palette.grey[400] },
      },
      textPrimary: {
        color: palette.text.primary,
        backgroundColor: 'transparent',
        '&:hover': { backgroundColor: palette.grey[100] },
        '&:disabled': { color: palette.grey[400], backgroundColor: 'transparent' },
      },
    },
  },
  MuiLink: {
    styleOverrides: {
      root: {
        color: palette.text.primary,
        fontWeight: 600,
        textDecorationColor: palette.text.primary,
        '&:hover': { color: palette.primary.main, textDecorationColor: palette.primary.main },
      },
    },
  },
  MuiTextField: {
    defaultProps: { variant: 'outlined' as const },
    styleOverrides: {
      root: {
        '& .MuiOutlinedInput-root': {
          borderRadius: borderRadius.md,
          transition: 'all 0.2s ease-in-out',
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: palette.primary[400] },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: palette.primary.main, borderWidth: 2 },
        },
      },
    },
  },
  MuiOutlinedInput: {
    styleOverrides: {
      root: {
        '& input:-webkit-autofill': {
          WebkitBoxShadow: `0 0 0 100px ${palette.background.paper} inset`,
          WebkitTextFillColor: palette.text.primary,
          caretColor: palette.text.primary,
          borderRadius: 'inherit',
          transition: 'background-color 5000s ease-in-out 0s',
        },
      },
    },
  },
  MuiInputLabel: {
    styleOverrides: {
      root: {
        "&[data-shrink='true']": {
          backgroundColor: palette.background.paper,
          paddingLeft: 4,
          paddingRight: 4,
        },
      },
    },
  },
  MuiCard: {
    styleOverrides: {
      root: {
        borderRadius: borderRadius.lg,
        boxShadow: 'none',
        border: `1px solid ${palette.divider}`,
        transition: 'all 0.2s ease-in-out',
        '&:hover': { boxShadow: 'none' },
      },
    },
  },
  MuiPaper: {
    styleOverrides: {
      root: { borderRadius: borderRadius.lg },
      elevation1: { boxShadow: shadows.sm },
      elevation2: { boxShadow: shadows.md },
      elevation3: { boxShadow: shadows.lg },
    },
  },
  MuiAppBar: {
    styleOverrides: {
      root: { borderRadius: 0 },
    },
  },
  MuiChip: {
    styleOverrides: {
      root: {
        borderRadius: borderRadius.full,
        fontWeight: 500,
        fontSize: '0.8125rem',
        height: 28,
      },
      colorDefault: { backgroundColor: palette.grey[100], color: palette.grey[700], border: `1px solid ${palette.grey[400]}` },
      colorSecondary: { backgroundColor: palette.secondary[200], color: palette.primary.main, border: `1px solid ${palette.primary.main}` },
      colorPrimary: {
        backgroundColor: palette.primary[100],
        color: palette.primary[700],
        border: `1px solid ${palette.primary[700]}`,
        '&:hover': { backgroundColor: palette.primary[200] },
      },
      colorSuccess: { backgroundColor: palette.tags.green.background, color: palette.tags.green.text, border: `1px solid ${palette.tags.green.text}` },
      colorInfo: { backgroundColor: palette.tags.blue.background, color: palette.tags.blue.text, border: `1px solid ${palette.tags.blue.text}` },
      colorWarning: { backgroundColor: palette.tags.yellow.background, color: palette.tags.yellow.text, border: `1px solid ${palette.tags.yellow.text}` },
      colorError: { backgroundColor: palette.tags.red.background, color: palette.tags.red.text, border: `1px solid ${palette.tags.red.text}` },
    },
  },
  MuiTableContainer: {
    styleOverrides: {
      root: { borderRadius: borderRadius.md, border: `1px solid ${palette.divider}` },
    },
  },
  MuiTable: {
    styleOverrides: {
      root: { borderCollapse: 'separate' as const, borderSpacing: 0 },
    },
  },
  MuiTableHead: {
    styleOverrides: {
      root: {
        backgroundColor: palette.grey[50],
        '& .MuiTableCell-head': {
          fontWeight: 600,
          color: palette.text.primary,
          fontSize: '0.875rem',
          borderBottom: `1px solid ${palette.divider}`,
          padding: '12px 16px',
        },
      },
    },
  },
  MuiTableBody: {
    styleOverrides: {
      root: {
        '& .MuiTableRow-root': {
          '&:hover': { backgroundColor: palette.grey[50] },
          '&:last-child .MuiTableCell-body': { borderBottom: 'none' },
        },
      },
    },
  },
  MuiTableRow: {
    styleOverrides: {
      root: {
        '&.Mui-selected': {
          backgroundColor: palette.primary[50],
          '&:hover': { backgroundColor: palette.primary[100] },
        },
      },
    },
  },
  MuiTableCell: {
    styleOverrides: {
      root: { borderBottom: `1px solid ${palette.divider}`, padding: '12px 16px', fontSize: '0.875rem' },
      head: { fontWeight: 600, color: palette.text.primary, backgroundColor: palette.grey[50] },
      body: { color: palette.text.primary },
    },
  },
  MuiTablePagination: {
    styleOverrides: {
      root: { borderTop: `1px solid ${palette.divider}`, color: palette.text.secondary },
      selectLabel: { color: palette.text.secondary, fontSize: '0.875rem' },
      displayedRows: { color: palette.text.secondary, fontSize: '0.875rem' },
      select: { fontSize: '0.875rem' },
    },
  },
  MuiCheckbox: {
    styleOverrides: {
      root: {
        color: palette.grey[400],
        '&.Mui-checked': { color: palette.primary.main },
        '&:hover': { backgroundColor: action.hover },
      },
    },
  },
  MuiTooltip: {
    styleOverrides: {
      tooltip: { borderRadius: borderRadius.sm, backgroundColor: palette.grey[900], fontSize: '0.75rem', fontWeight: 500, padding: '6px 12px' },
      arrow: { color: palette.grey[900] },
    },
  },
  MuiDialog: {
    styleOverrides: {
      paper: { borderRadius: borderRadius.xl, boxShadow: shadows['2xl'] },
    },
  },
  MuiSwitch: {
    styleOverrides: {
      root: { width: 48, height: 28, padding: 0 },
      switchBase: {
        padding: 2,
        '&.Mui-checked': {
          transform: 'translateX(20px)',
          color: '#fff',
          '& + .MuiSwitch-track': { backgroundColor: palette.primary.main, opacity: 1 },
        },
      },
      thumb: { width: 24, height: 24, boxShadow: shadows.sm },
      track: { borderRadius: 14, backgroundColor: palette.grey[300], opacity: 1 },
    },
  },
  MuiAvatar: {
    styleOverrides: {
      root: { fontWeight: 600 },
      colorDefault: { background: brandGradient, color: '#fff' },
    },
  },
  MuiTab: {
    styleOverrides: {
      root: { textTransform: 'none' as const, fontWeight: 500, fontSize: '0.9375rem' },
    },
  },
  MuiTabs: {
    styleOverrides: {
      root: { borderBottom: `1px solid ${palette.divider}` },
      indicator: { height: 3, borderRadius: 0 },
    },
  },
} as const;

export const lightTheme = createTheme({
  cssVariables: true,
  spacing: 8,
  palette: {
    mode: 'light',
    primary: palette.primary,
    secondary: palette.secondary,
    error: palette.error,
    warning: palette.warning,
    info: palette.info,
    success: palette.success,
    grey: palette.grey,
    text: palette.text,
    background: palette.background,
    divider: palette.divider,
    action,
  },
  typography: { ...typography },
  shape: { borderRadius: borderRadius.md },
  shadows: generateShadows(),
  components,
});

export const darkTheme = createTheme({
  cssVariables: true,
  spacing: 8,
  palette: {
    mode: 'dark',
    primary: palette.primary,
    secondary: palette.secondary,
    error: palette.error,
    warning: palette.warning,
    info: palette.info,
    success: palette.success,
    background: { default: '#121212', paper: '#1E1E1E' },
    text: { primary: '#F5F5F5', secondary: '#AAAAAA', disabled: '#555555' },
    divider: 'rgba(255,255,255,0.1)',
  },
  typography: { ...typography },
  shape: { borderRadius: borderRadius.md },
  shadows: generateShadows(),
  components: {
    ...components,
    MuiPaper: {
      styleOverrides: {
        root: { borderRadius: borderRadius.lg, backgroundImage: 'none' },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '12px 16px', fontSize: '0.875rem' },
        head: { fontWeight: 600, backgroundColor: '#1E1E1E', color: '#AAAAAA' },
        body: { color: '#F5F5F5' },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: { '&:hover': { backgroundColor: 'rgba(255,255,255,0.04)' } },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          "&[data-shrink='true']": {
            backgroundColor: '#1E1E1E',
            paddingLeft: 4,
            paddingRight: 4,
          },
        },
      },
    },
  },
});

export const createMachinaTheme = () => lightTheme;
