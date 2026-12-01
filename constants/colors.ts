/**
 * Extended Color System
 * Semantic color tokens with dark/light mode support
 * Based on the original palette but expanded for a complete design system
 */

// ============================================
// BASE PALETTE (Original brand colors preserved)
// ============================================
const basePalette = {
  // Brand
  violet: {
    50: '#F5F0FF',
    100: '#E9D8FD',
    200: '#D6BCFA',
    300: '#B794F4',
    400: '#9F7AEA',
    500: '#8B5CF6',  // Primary brand
    600: '#7C3AED',
    700: '#6D28D9',
    800: '#5B21B6',
    900: '#4C1D95',
    950: '#2E1065',
  },

  // Neutral dark (current app theme)
  dark: {
    50: '#F8F7FC',
    100: '#F0EEF5',
    200: '#E1DDE9',
    300: '#C4BEDC',
    400: '#9A97A8',  // muted
    500: '#7D798F',
    600: '#646078',
    700: '#4E4B62',
    800: '#3D3B51',
    900: '#2E2B3E',
    950: '#1E1C2A',
    1000: '#101014', // midnight - app background
  },

  // Neutral light (for future light mode)
  light: {
    50: '#FAFAFA',
    100: '#F4F4F5',
    200: '#E4E4E7',
    300: '#D4D4D8',
    400: '#A1A1AA',
    500: '#71717A',
    600: '#52525B',
    700: '#3F3F46',
    800: '#27272A',
    900: '#18181B',
    950: '#09090B',
  },

  // Semantic
  success: {
    50: '#F0FDF4',
    100: '#DCFCE7',
    200: '#BBF7D0',
    300: '#86EFAC',
    400: '#4ADE80',
    500: '#22C55E',
    600: '#16A34A',
    700: '#15803D',
    800: '#166534',
    900: '#14532D',
  },

  warning: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#F59E0B',
    600: '#D97706',
    700: '#B45309',
    800: '#92400E',
    900: '#78350F',
  },

  danger: {
    50: '#FEF2F2',
    100: '#FEE2E2',
    200: '#FECACA',
    300: '#FCA5A5',
    400: '#F87171',  // Original danger
    500: '#EF4444',
    600: '#DC2626',
    700: '#B91C1C',
    800: '#991B1B',
    900: '#7F1D1D',
  },

  info: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    200: '#BFDBFE',
    300: '#93C5FD',
    400: '#60A5FA',
    500: '#3B82F6',
    600: '#2563EB',
    700: '#1D4ED8',
    800: '#1E40AF',
    900: '#1E3A8A',
  },
};

// ============================================
// SEMANTIC COLOR TOKENS (Dark Mode - Current)
// ============================================
export const colorsDark = {
  // Backgrounds
  background: {
    primary: basePalette.dark[1000],      // #101014 - Main app background
    secondary: basePalette.dark[950],     // #1E1C2A - Cards, modals
    tertiary: basePalette.dark[900],      // #2E2B3E - Elevated surfaces
    inverse: basePalette.dark[50],        // #F8F7FC - For inverted content
  },

  // Surfaces
  surface: {
    primary: basePalette.dark[950],       // #1E1C2A - Primary cards
    secondary: basePalette.dark[900],     // #2E2B3E - Secondary cards
    tertiary: basePalette.dark[800],      // #3D3B51 - Tertiary/hover
    highlight: basePalette.violet[950],   // #2E1065 - Highlight/accent surface
    overlay: 'rgba(16, 16, 20, 0.8)',     // Modal backdrop
  },

  // Borders
  border: {
    primary: basePalette.dark[800],       // #3D3B51 - Default borders
    secondary: basePalette.dark[700],     // #4E4B62 - Subtle borders
    focus: basePalette.violet[500],       // #8B5CF6 - Focus rings
    error: basePalette.danger[500],       // #EF4444 - Error borders
    success: basePalette.success[500],    // #22C55E - Success borders
  },

  // Text
  text: {
    primary: basePalette.dark[50],        // #F8F7FC - Primary text
    secondary: basePalette.dark[300],     // #C4BEDC - Secondary text
    tertiary: basePalette.dark[400],      // #9A97A8 - Muted/placeholder
    inverse: basePalette.dark[1000],      // #101014 - On dark backgrounds
    brand: basePalette.violet[400],       // #9F7AEA - Brand text
    link: basePalette.violet[300],        // #B794F4 - Links
    error: basePalette.danger[400],       // #F87171 - Error text
    success: basePalette.success[400],    // #4ADE80 - Success text
    warning: basePalette.warning[400],    // #FBBF24 - Warning text
    onBrand: basePalette.dark[1000],      // #101014 - Text on brand color
  },

  // Brand
  brand: {
    primary: basePalette.violet[500],     // #8B5CF6 - Primary brand
    primaryHover: basePalette.violet[400], // #9F7AEA - Hover state
    primaryPress: basePalette.violet[600], // #7C3AED - Press state
    secondary: basePalette.violet[300],   // #B794F4 - Secondary brand
    light: basePalette.violet[100],       // #E9D8FD - Light brand bg
    dark: basePalette.violet[900],        // #4C1D95 - Dark brand bg
    gradient: ['#8B5CF6', '#6D28D9'] as const, // Gradient stops
  },

  // Status
  status: {
    success: basePalette.success[500],    // #22C55E
    successBg: basePalette.success[900],  // #14532D
    successBorder: basePalette.success[800], // #166534
    warning: basePalette.warning[500],    // #F59E0B
    warningBg: basePalette.warning[900],  // #78350F
    warningBorder: basePalette.warning[800], // #92400E
    danger: basePalette.danger[500],      // #EF4444
    dangerBg: basePalette.danger[900],    // #7F1D1D
    dangerBorder: basePalette.danger[800], // #991B1B
    info: basePalette.info[500],          // #3B82F6
    infoBg: basePalette.info[900],        // #1E3A8A
    infoBorder: basePalette.info[800],    // #1E40AF
  },

  // Interactive
  interactive: {
    primary: basePalette.violet[500],     // Primary buttons
    primaryHover: basePalette.violet[400],
    primaryPress: basePalette.violet[600],
    primaryDisabled: basePalette.violet[900],
    secondary: basePalette.dark[800],     // Secondary buttons
    secondaryHover: basePalette.dark[700],
    secondaryPress: basePalette.dark[600],
    ghost: 'transparent',                 // Ghost buttons
    ghostHover: basePalette.dark[900],
    ghostPress: basePalette.dark[800],
  },

  // Legacy aliases (for backward compatibility) - using unique keys to avoid duplicates
  midnight: basePalette.dark[1000],
  graphite: basePalette.dark[950],
  graphiteLight: basePalette.dark[900],
  violet: basePalette.violet[500],
  lightViolet: basePalette.violet[300],
  ivory: basePalette.dark[50],
  muted: basePalette.dark[400],
  legacyBorder: basePalette.dark[800],
  legacyDanger: basePalette.danger[400],
  legacySuccess: basePalette.success[400],
  legacyError: basePalette.danger[400],
};

// ============================================
// LIGHT MODE TOKENS (Future-ready)
// ============================================
export const colorsLight = {
  background: {
    primary: basePalette.light[50],       // #FAFAFA
    secondary: basePalette.light[100],    // #F4F4F5
    tertiary: basePalette.light[200],     // #E4E4E7
    inverse: basePalette.light[950],      // #09090B
  },
  surface: {
    primary: basePalette.light[100],      // #F4F4F5
    secondary: basePalette.light[200],    // #E4E4E7
    tertiary: basePalette.light[300],     // #D4D4D8
    highlight: basePalette.violet[50],    // #F5F0FF
    overlay: 'rgba(9, 9, 11, 0.5)',
  },
  border: {
    primary: basePalette.light[300],      // #D4D4D8
    secondary: basePalette.light[200],    // #E4E4E7
    focus: basePalette.violet[600],       // #7C3AED
    error: basePalette.danger[600],       // #DC2626
    success: basePalette.success[600],    // #16A34A
  },
  text: {
    primary: basePalette.light[950],      // #09090B
    secondary: basePalette.light[700],    // #3F3F46
    tertiary: basePalette.light[500],     // #71717A
    inverse: basePalette.light[50],       // #FAFAFA
    brand: basePalette.violet[600],       // #7C3AED
    link: basePalette.violet[500],        // #8B5CF6
    error: basePalette.danger[600],       // #DC2626
    success: basePalette.success[600],    // #16A34A
    warning: basePalette.warning[600],    // #D97706
    onBrand: basePalette.light[50],       // #FAFAFA
  },
  brand: {
    primary: basePalette.violet[600],     // #7C3AED
    primaryHover: basePalette.violet[500], // #8B5CF6
    primaryPress: basePalette.violet[700], // #6D28D9
    secondary: basePalette.violet[400],   // #9F7AEA
    light: basePalette.violet[100],       // #E9D8FD
    dark: basePalette.violet[800],        // #5B21B6
    gradient: ['#7C3AED', '#6D28D9'] as const,
  },
  status: {
    success: basePalette.success[600],    // #16A34A
    successBg: basePalette.success[50],   // #F0FDF4
    successBorder: basePalette.success[200], // #BBF7D0
    warning: basePalette.warning[600],    // #D97706
    warningBg: basePalette.warning[50],   // #FFFBEB
    warningBorder: basePalette.warning[200], // #FDE68A
    danger: basePalette.danger[600],      // #DC2626
    dangerBg: basePalette.danger[50],     // #FEF2F2
    dangerBorder: basePalette.danger[200], // #FECACA
    info: basePalette.info[600],          // #2563EB
    infoBg: basePalette.info[50],         // #EFF6FF
    infoBorder: basePalette.info[200],    // #BFDBFE
  },
  interactive: {
    primary: basePalette.violet[600],
    primaryHover: basePalette.violet[500],
    primaryPress: basePalette.violet[700],
    primaryDisabled: basePalette.violet[200],
    secondary: basePalette.light[300],
    secondaryHover: basePalette.light[400],
    secondaryPress: basePalette.light[500],
    ghost: 'transparent',
    ghostHover: basePalette.light[200],
    ghostPress: basePalette.light[300],
  },
  // Legacy
  midnight: basePalette.light[50],
  graphite: basePalette.light[100],
  graphiteLight: basePalette.light[200],
  violet: basePalette.violet[600],
  lightViolet: basePalette.violet[400],
  ivory: basePalette.light[950],
  muted: basePalette.light[500],
  legacyBorder: basePalette.light[300],
  legacyDanger: basePalette.danger[600],
  legacySuccess: basePalette.success[600],
  legacyError: basePalette.danger[600],
};

// ============================================
// EXPORT (Default to dark mode for now)
// ============================================
export const colors = colorsDark;

export type ColorScheme = 'dark' | 'light';
export type Colors = {
  background: typeof colorsDark.background;
  surface: typeof colorsDark.surface;
  border: typeof colorsDark.border;
  text: typeof colorsDark.text;
  brand: Omit<typeof colorsDark.brand, 'gradient'> & { gradient: readonly [string, string] };
  status: typeof colorsDark.status;
  interactive: typeof colorsDark.interactive;
  midnight: string;
  graphite: string;
  graphiteLight: string;
  violet: string;
  lightViolet: string;
  ivory: string;
  muted: string;
  legacyBorder: string;
  legacyDanger: string;
  legacySuccess: string;
  legacyError: string;
};