import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colorsDark, colorsLight, ColorScheme, Colors } from '../constants/colors';

interface ThemeContextType {
  colorScheme: ColorScheme;
  colors: Colors;
  toggleColorScheme: () => void;
  setColorScheme: (scheme: ColorScheme) => void;
  themeColor: string;
  setThemeColor: (color: string) => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

const THEME_COLORS = [
  { name: 'Violet', value: '#8B5CF6' },
  { name: 'Blue', value: '#3B82F6' },
  { name: 'Pink', value: '#EC4899' },
  { name: 'Green', value: '#22C55E' },
  { name: 'Orange', value: '#F97316' },
  { name: 'Red', value: '#EF4444' },
  { name: 'Cyan', value: '#06B6D4' },
  { name: 'Amber', value: '#F59E0B' },
];

function getThemeColors(baseColors: Colors, themeColor: string): Colors {
  // Create a new colors object with the custom theme color
  const newColors: Colors = { ...baseColors };

  // Update brand colors with the new theme color
  const hexToRgb = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return { r, g, b };
  };

  const rgb = getThemeColorsFromHex(themeColor);

  // Generate color shades from the theme color
  const generateShades = (r: number, g: number, b: number) => ({
    50: `rgb(${Math.min(255, r + 200)}, ${Math.min(255, g + 200)}, ${Math.min(255, b + 200)})`,
    100: `rgb(${Math.min(255, r + 170)}, ${Math.min(255, g + 170)}, ${Math.min(255, b + 170)})`,
    200: `rgb(${Math.min(255, r + 140)}, ${Math.min(255, g + 140)}, ${Math.min(255, b + 140)})`,
    300: `rgb(${Math.min(255, r + 100)}, ${Math.min(255, g + 100)}, ${Math.min(255, b + 100)})`,
    400: `rgb(${Math.min(255, r + 60)}, ${Math.min(255, g + 60)}, ${Math.min(255, b + 60)})`,
    500: `rgb(${r}, ${g}, ${b})`,
    600: `rgb(${Math.max(0, r - 30)}, ${Math.max(0, g - 30)}, ${Math.max(0, b - 30)})`,
    700: `rgb(${Math.max(0, r - 60)}, ${Math.max(0, g - 60)}, ${Math.max(0, b - 60)})`,
    800: `rgb(${Math.max(0, r - 90)}, ${Math.max(0, g - 90)}, ${Math.max(0, b - 90)})`,
    900: `rgb(${Math.max(0, r - 120)}, ${Math.max(0, g - 120)}, ${Math.max(0, b - 120)})`,
  });

  const shades = generateShades(rgb.r, rgb.g, rgb.b);

  newColors.brand = {
    ...newColors.brand,
    primary: themeColor,
    primaryHover: shades[400],
    primaryPress: shades[600],
    secondary: shades[300],
    light: shades[100],
    dark: shades[800],
    gradient: [themeColor, shades[600]],
  };

  newColors.interactive = {
    ...newColors.interactive,
    primary: themeColor,
    primaryHover: shades[400],
    primaryPress: shades[600],
    primaryDisabled: shades[800],
  };

  return newColors;
}

function getThemeColorsFromHex(hex: string): { r: number; g: number; b: number } {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemColorScheme = useRNColorScheme();
  const [colorScheme, setColorSchemeState] = useState<ColorScheme>('dark');
  const [themeColor, setThemeColorState] = useState<string>('#8B5CF6');
  const [initialized, setInitialized] = useState(false);

  // Load persisted preferences
  useEffect(() => {
    const loadPrefs = async () => {
      try {
        const [savedScheme, savedThemeColor] = await Promise.all([
          AsyncStorage.getItem('colorScheme'),
          AsyncStorage.getItem('themeColor'),
        ]);
        if (savedScheme === 'dark' || savedScheme === 'light') {
          setColorSchemeState(savedScheme);
        } else if (systemColorScheme) {
          setColorSchemeState(systemColorScheme);
        }
        if (savedThemeColor) {
          setThemeColorState(savedThemeColor);
        }
      } catch {
        if (systemColorScheme) {
          setColorSchemeState(systemColorScheme);
        }
      } finally {
        setInitialized(true);
      }
    };
    loadPrefs();
  }, [systemColorScheme]);

  // Persist preferences
  useEffect(() => {
    if (!initialized) return;
    AsyncStorage.setItem('colorScheme', colorScheme);
    AsyncStorage.setItem('themeColor', themeColor);
  }, [colorScheme, themeColor, initialized]);

  const colors = useCallback((): Colors => {
    const baseColors = colorScheme === 'dark' ? colorsDark : colorsLight;
    return getThemeColors(baseColors, themeColor);
  }, [colorScheme, themeColor]);

  const toggleColorScheme = useCallback(() => {
    setColorSchemeState(prev => prev === 'dark' ? 'light' : 'dark');
  }, []);

  const setColorScheme = useCallback((scheme: ColorScheme) => {
    setColorSchemeState(scheme);
  }, []);

  const setThemeColor = useCallback((color: string) => {
    setThemeColorState(color);
  }, []);

  if (!initialized) {
    return <>{children}</>;
  }

  return (
    <ThemeContext.Provider value={{
      colorScheme,
      colors: colors(),
      toggleColorScheme,
      setColorScheme,
      themeColor,
      setThemeColor,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export { THEME_COLORS };