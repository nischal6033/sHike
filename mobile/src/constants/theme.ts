export const colors = {
  primary: '#1a5c38',
  primaryLight: '#2d7a4f',
  primaryDark: '#0f3a22',
  secondary: '#f5a623',
  secondaryLight: '#f7be5d',
  background: '#f8f9fa',
  surface: '#ffffff',
  error: '#e53935',
  success: '#43a047',
  warning: '#fb8c00',
  info: '#039be5',
  text: {
    primary: '#1a1a2e',
    secondary: '#6b7280',
    disabled: '#9ca3af',
    inverse: '#ffffff',
  },
  border: '#e5e7eb',
  divider: '#f3f4f6',
  difficulty: {
    easy: '#43a047',
    moderate: '#fb8c00',
    hard: '#e53935',
    expert: '#6a1a4c',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const typography = {
  fontSizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
    xxxl: 30,
  },
  fontWeights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
};
