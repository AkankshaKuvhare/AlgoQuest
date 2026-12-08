import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { UserProfile } from '../types';
import { authService } from '../services/auth';

export interface AuthContextType {
  currentUser: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, user: UserProfile) => void;
  logout: () => void;
  updateUser: (user: UserProfile) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [token, setToken] = useState<string | null>(authService.getToken());
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const logout = useCallback(() => {
    authService.clearToken();
    setToken(null);
    setCurrentUser(null);
  }, []);

  const login = useCallback((newToken: string, user: UserProfile) => {
    authService.saveToken(newToken);
    setToken(newToken);
    setCurrentUser(user);
  }, []);

  const updateUser = useCallback((user: UserProfile) => {
    setCurrentUser(user);
  }, []);

  const refreshUser = useCallback(async () => {
    const storedToken = authService.getToken();
    if (!storedToken) {
      setIsLoading(false);
      return;
    }

    try {
      const user = await authService.getMe(storedToken);
      setCurrentUser(user);
      setToken(storedToken);
    } catch {
      // Token is expired or invalid
      logout();
    } finally {
      setIsLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const value: AuthContextType = {
    currentUser,
    token,
    isAuthenticated: !!token && !!currentUser,
    isLoading,
    login,
    logout,
    updateUser,
    refreshUser,
  };

  return React.createElement(AuthContext.Provider, { value }, children);
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const authStore = {
  getToken: () => authService.getToken(),
  isAuthenticated: () => !!authService.getToken(),
};
