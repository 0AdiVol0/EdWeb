import React, { createContext, useEffect } from 'react';

export const DarkModeContext = createContext();

export function DarkModeProvider({ children }) {
  // Dark mode is always enabled
  const darkMode = true;

  useEffect(() => {
    // Always set dark mode
    document.documentElement.setAttribute('data-theme', 'dark');
  }, []);

  // Toggle function removed - dark mode is permanent
  return (
    <DarkModeContext.Provider value={{ darkMode }}>
      {children}
    </DarkModeContext.Provider>
  );
}

export function useDarkMode() {
  return React.useContext(DarkModeContext);
}
