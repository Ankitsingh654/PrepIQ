import React, { createContext, useState, ReactNode, useCallback } from 'react';

interface LoadingContextProps {
  loadingCount: number;
  setLoading: (value: boolean) => void;
  error: string | null;
  setError: (msg: string | null) => void;
  retryCallback: (() => void) | null;
  setRetryCallback: (cb: (() => void) | null) => void;
}

export const LoadingContext = createContext<LoadingContextProps>({
  loadingCount: 0,
  setLoading: () => {},
  error: null,
  setError: () => {},
  retryCallback: null,
  setRetryCallback: () => {},
});

export const LoadingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [loadingCount, setLoadingCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [retryCallback, setRetryCallback] = useState<(() => void) | null>(null);

  const setLoading = useCallback((value: boolean) => {
    setLoadingCount(prev => (value ? prev + 1 : Math.max(prev - 1, 0)));
  }, []);

  return (
    <LoadingContext.Provider value={{ loadingCount, setLoading, error, setError, retryCallback, setRetryCallback }}>
      {children}
    </LoadingContext.Provider>
  );
};
