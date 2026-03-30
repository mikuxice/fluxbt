'use client';

import * as React from 'react';

interface PreferencesContextType {
  hideServerAddress: boolean;
  setHideServerAddress: (hide: boolean) => void;
}

const PreferencesContext = React.createContext<PreferencesContextType | undefined>(undefined);

const HIDE_SERVER_ADDRESS_KEY = 'fluxbt-hide-server-address';

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [hideServerAddress, setHideServerAddressState] = React.useState(false);

  React.useEffect(() => {
    try {
      const stored = localStorage.getItem(HIDE_SERVER_ADDRESS_KEY);
      if (stored === 'true') {
        setHideServerAddressState(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const setHideServerAddress = (hide: boolean) => {
    setHideServerAddressState(hide);
    try {
      localStorage.setItem(HIDE_SERVER_ADDRESS_KEY, String(hide));
    } catch {
      // ignore
    }
  };

  return (
    <PreferencesContext.Provider value={{ hideServerAddress, setHideServerAddress }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = React.useContext(PreferencesContext);
  if (context === undefined) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return context;
}
