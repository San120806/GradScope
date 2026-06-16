'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { setSessionCookie, getSessionCookie, clearSessionCookie } from './cookieSession';

export interface SessionUser {
  _id: string;
  name: string;
  email: string;
}

interface SessionContextType {
  user: SessionUser | null;
  loading: boolean;
  login: (user: SessionUser) => void;
  logout: () => void;
}

const SessionContext = createContext<SessionContextType>({
  user: null,
  loading: true,
  login: () => {},
  logout: () => {},
});

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Try localStorage first (fastest)
    try {
      const stored = localStorage.getItem('gradscope_user');
      if (stored) {
        setUser(JSON.parse(stored));
        setLoading(false);
        return;
      }
    } catch {
      localStorage.removeItem('gradscope_user');
    }

    // Fall back to cookie
    const cookieUser = getSessionCookie();
    if (cookieUser) {
      setUser(cookieUser);
      try {
        localStorage.setItem('gradscope_user', JSON.stringify(cookieUser));
      } catch {}
    }

    setLoading(false);
  }, []);

  const login = (userData: SessionUser) => {
    try {
      localStorage.setItem('gradscope_user', JSON.stringify(userData));
    } catch {}
    setSessionCookie(userData);
    setUser(userData); // Updates ALL components consuming this context instantly
  };

  const logout = () => {
    try {
      localStorage.removeItem('gradscope_user');
    } catch {}
    clearSessionCookie();
    setUser(null);
    window.location.href = '/';
  };

  return (
    <SessionContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </SessionContext.Provider>
  );
}

// This hook now reads from the GLOBAL context — all components share the same state
export function useSession() {
  return useContext(SessionContext);
}
