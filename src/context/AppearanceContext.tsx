import React, { createContext, useContext, useState, useEffect } from 'react';

export type TextSize = 'small' | 'standard' | 'large';
export type ContentWidth = 'standard' | 'wide';
export type ThemeColor = 'automatic' | 'light' | 'dark';

interface AppearanceContextType {
  textSize: TextSize;
  setTextSize: (size: TextSize) => void;
  contentWidth: ContentWidth;
  setContentWidth: (width: ContentWidth) => void;
  themeColor: ThemeColor;
  setThemeColor: (color: ThemeColor) => void;
}

const AppearanceContext = createContext<AppearanceContextType | undefined>(undefined);

export function AppearanceProvider({ children }: { children: React.ReactNode }) {
  const [textSize, setTextSizeState] = useState<TextSize>(() => {
    return (localStorage.getItem('wiki_appearance_text') as TextSize) || 'standard';
  });

  const [contentWidth, setContentWidthState] = useState<ContentWidth>(() => {
    return (localStorage.getItem('wiki_appearance_width') as ContentWidth) || 'standard';
  });

  const [themeColor, setThemeColorState] = useState<ThemeColor>(() => {
    return (localStorage.getItem('wiki_appearance_color') as ThemeColor) || 'light';
  });

  // Apply theme color
  useEffect(() => {
    localStorage.setItem('wiki_appearance_color', themeColor);
    const root = document.documentElement;
    if (themeColor === 'dark') {
      root.classList.add('dark');
    } else if (themeColor === 'light') {
      root.classList.remove('dark');
    } else {
      // automatic: match system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [themeColor]);

  // Apply text size
  useEffect(() => {
    localStorage.setItem('wiki_appearance_text', textSize);
    const root = document.documentElement;
    root.classList.remove('text-size-small', 'text-size-standard', 'text-size-large');
    root.classList.add(`text-size-${textSize}`);
  }, [textSize]);

  // Apply content width
  useEffect(() => {
    localStorage.setItem('wiki_appearance_width', contentWidth);
  }, [contentWidth]);

  const setTextSize = (size: TextSize) => setTextSizeState(size);
  const setContentWidth = (width: ContentWidth) => setContentWidthState(width);
  const setThemeColor = (color: ThemeColor) => setThemeColorState(color);

  return (
    <AppearanceContext.Provider
      value={{
        textSize,
        setTextSize,
        contentWidth,
        setContentWidth,
        themeColor,
        setThemeColor,
      }}
    >
      {children}
    </AppearanceContext.Provider>
  );
}

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) {
    throw new Error('useAppearance must be used within an AppearanceProvider');
  }
  return context;
}
