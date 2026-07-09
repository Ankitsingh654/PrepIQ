import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { Network } from '@capacitor/network';

interface OfflineContextProps {
  isOnline: boolean;
  setOnline: (online: boolean) => void;
  retryCallback: (() => void) | null;
  setRetryCallback: (cb: (() => void) | null) => void;
}

export const OfflineContext = createContext<OfflineContextProps>({
  isOnline: true,
  setOnline: () => {},
  retryCallback: null,
  setRetryCallback: () => {},
});

export const OfflineProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [retryCallback, setRetryCallback] = useState<(() => void) | null>(null);

  useEffect(() => {
    // Get initial network status
    Network.getStatus().then(status => setIsOnline(status.connected));
    // Listen for network changes
    const listenerPromise = Network.addListener('networkStatusChange', status => {
      setIsOnline(status.connected);
    });
    return () => {
      listenerPromise.then(listener => listener.remove());
    };
  }, []);

  const setOnline = (online: boolean) => setIsOnline(online);

  return (
    <OfflineContext.Provider value={{ isOnline, setOnline, retryCallback, setRetryCallback }}>
      {children}
    </OfflineContext.Provider>
  );
};
