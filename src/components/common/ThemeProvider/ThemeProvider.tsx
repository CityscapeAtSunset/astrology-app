import React, { createContext, useContext, useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { setTheme } from '@/store/slices/uiSlice';

export type ThemeMode = 'light' | 'dark' | 'auto';
export type ThemeType = 'default' | 'mystical' | 'celestial' | 'golden';

interface ThemeContextType {
  themeMode: ThemeMode;
  themeType: ThemeType;
  setThemeMode: (mode: ThemeMode) => void;
  setThemeType: (type: ThemeType) => void;
  isDarkMode: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const dispatch = useDispatch();
  const { theme: themeMode } = useSelector((state: RootState) => state.ui);
  const [themeType, setThemeTypeState] = useState<ThemeType>('mystical');
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    // Apply theme mode
    const updateThemeMode = () => {
      let shouldBeDark = true; // Default to dark for mystical theme
      
      if (themeMode === 'auto') {
        shouldBeDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      } else {
        shouldBeDark = themeMode === 'dark';
      }
      
      setIsDarkMode(shouldBeDark);
      
      // Apply theme to document
      document.documentElement.setAttribute('data-theme', shouldBeDark ? 'dark' : 'light');
      document.body.classList.toggle('dark-mode', shouldBeDark);
    };

    updateThemeMode();

    // Listen for system theme changes if in auto mode
    if (themeMode === 'auto') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaQuery.addEventListener('change', updateThemeMode);
      
      return () => {
        mediaQuery.removeEventListener('change', updateThemeMode);
      };
    }
  }, [themeMode]);

  useEffect(() => {
    // Apply theme type
    document.body.classList.remove('mystical-theme', 'celestial-theme', 'golden-theme');
    document.body.classList.add(`${themeType}-theme`);
    
    // Update CSS variables based on theme
    const root = document.documentElement;
    
    switch (themeType) {
      case 'mystical':
        root.style.setProperty('--theme-primary', '#4A235A');
        root.style.setProperty('--theme-secondary', '#6C3483');
        root.style.setProperty('--theme-tertiary', '#9B59B6');
        root.style.setProperty('--theme-accent', '#D7BDE2');
        root.style.setProperty('--theme-background', '#1A1A2E');
        root.style.setProperty('--theme-surface', '#16213E');
        root.style.setProperty('--theme-text', '#F5F3F0');
        root.style.setProperty('--theme-text-secondary', '#D7BDE2');
        root.style.setProperty('--theme-border', '#4A235A');
        root.style.setProperty('--theme-shadow', 'rgba(74, 35, 90, 0.3)');
        root.style.setProperty('--theme-card-bg', '#16213E');
        root.style.setProperty('--theme-modal-bg', '#1A1A2E');
        root.style.setProperty('--theme-input-bg', '#2C1E3A');
        break;
        
      case 'celestial':
        root.style.setProperty('--theme-primary', '#0F0F1E');
        root.style.setProperty('--theme-secondary', '#1A1A2E');
        root.style.setProperty('--theme-tertiary', '#6C5CE7');
        root.style.setProperty('--theme-accent', '#A29BFE');
        root.style.setProperty('--theme-background', '#0F0F1E');
        root.style.setProperty('--theme-surface', '#1A1A2E');
        root.style.setProperty('--theme-text', '#F5F3F0');
        root.style.setProperty('--theme-text-secondary', '#A29BFE');
        root.style.setProperty('--theme-border', '#2D3561');
        root.style.setProperty('--theme-shadow', 'rgba(108, 92, 231, 0.2)');
        root.style.setProperty('--theme-card-bg', '#1A1A2E');
        root.style.setProperty('--theme-modal-bg', '#16213E');
        root.style.setProperty('--theme-input-bg', '#2D3561');
        break;
        
      case 'golden':
        root.style.setProperty('--theme-primary', '#B9770E');
        root.style.setProperty('--theme-secondary', '#D4AC0D');
        root.style.setProperty('--theme-tertiary', '#F4D03F');
        root.style.setProperty('--theme-accent', '#F7DC6F');
        root.style.setProperty('--theme-background', '#1A1A2E');
        root.style.setProperty('--theme-surface', '#16213E');
        root.style.setProperty('--theme-text', '#F5F3F0');
        root.style.setProperty('--theme-text-secondary', '#F7DC6F');
        root.style.setProperty('--theme-border', '#B9770E');
        root.style.setProperty('--theme-shadow', 'rgba(185, 119, 14, 0.3)');
        root.style.setProperty('--theme-card-bg', '#16213E');
        root.style.setProperty('--theme-modal-bg', '#1A1A2E');
        root.style.setProperty('--theme-input-bg', '#2C1E3A');
        break;
        
      default:
        // Reset to default values
        root.style.removeProperty('--theme-primary');
        root.style.removeProperty('--theme-secondary');
        root.style.removeProperty('--theme-tertiary');
        root.style.removeProperty('--theme-accent');
        root.style.removeProperty('--theme-background');
        root.style.removeProperty('--theme-surface');
        root.style.removeProperty('--theme-text');
        root.style.removeProperty('--theme-text-secondary');
        root.style.removeProperty('--theme-border');
        root.style.removeProperty('--theme-shadow');
        root.style.removeProperty('--theme-card-bg');
        root.style.removeProperty('--theme-modal-bg');
        root.style.removeProperty('--theme-input-bg');
        break;
    }
  }, [themeType]);

  const handleSetThemeMode = (mode: ThemeMode) => {
    dispatch(setTheme(mode));
  };

  const handleSetThemeType = (type: ThemeType) => {
    setThemeTypeState(type);
  };

  const value: ThemeContextType = {
    themeMode,
    themeType,
    setThemeMode: handleSetThemeMode,
    setThemeType: handleSetThemeType,
    isDarkMode,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;