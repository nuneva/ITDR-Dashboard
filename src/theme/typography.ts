/**
 * Beyond Identity Machina Design Theme - Typography
 * 
 * Using Manrope for headings and Inter for body/UI text.
 * JetBrains Mono for code and technical content.
 */

export const typography = {
  // Font families
  fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  fontFamilyHeading: '"Manrope", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  fontFamilyMono: '"JetBrains Mono", "Fira Code", "SF Mono", Consolas, monospace',
  
  // Font weights
  fontWeightLight: 300,
  fontWeightRegular: 400,
  fontWeightMedium: 500,
  fontWeightSemiBold: 600,
  fontWeightBold: 700,

  // Headings - Manrope
  h1: { fontFamily: '"Manrope", sans-serif', fontWeight: 700, fontSize: '3rem', lineHeight: 1.4 },
  h2: { fontFamily: '"Manrope", sans-serif', fontWeight: 700, fontSize: '2.5rem', lineHeight: 1.4 },
  h3: { fontFamily: '"Manrope", sans-serif', fontWeight: 600, fontSize: '2rem', lineHeight: 1.4 },
  h4: { fontFamily: '"Manrope", sans-serif', fontWeight: 600, fontSize: '1.75rem', lineHeight: 1.4 },
  h5: { fontFamily: '"Manrope", sans-serif', fontWeight: 600, fontSize: '1.5rem', lineHeight: 1.4 },
  h6: { fontFamily: '"Manrope", sans-serif', fontWeight: 600, fontSize: '1.125rem', lineHeight: 1.4 },

  // Subtitle - Inter
  subtitle1: { fontFamily: '"Inter", sans-serif', fontWeight: 500, fontSize: '1.125rem', lineHeight: 1.5 },
  subtitle2: { fontFamily: '"Inter", sans-serif', fontWeight: 500, fontSize: '0.875rem', lineHeight: 1.5 },

  // Body text - Inter
  body1: { fontFamily: '"Inter", sans-serif', fontWeight: 400, fontSize: '1rem', lineHeight: 1.5 },
  body2: { fontFamily: '"Inter", sans-serif', fontWeight: 400, fontSize: '0.875rem', lineHeight: 1.5 },

  // Button text
  button: { fontFamily: '"Inter", sans-serif', fontWeight: 500, fontSize: '1rem', lineHeight: 1.5, textTransform: 'none' },

  // Caption & overline
  caption: { fontFamily: '"Inter", sans-serif', fontWeight: 400, fontSize: '0.75rem', lineHeight: 1.5 },
  overline: { fontFamily: '"Inter", sans-serif', fontWeight: 700, fontSize: '0.875rem', lineHeight: 1.5, textTransform: 'uppercase' },
} as const;

