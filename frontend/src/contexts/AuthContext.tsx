
import type { AxiosError } from "axios";
import axios from "axios";
import { createContext, useEffect, useState, type ReactNode } from "react";

const API_BASE_URL = import.meta.env.VITE_API_URL;

export interface User {
  id: string;
  email: string;
}

type AuthProviderProps = { children: ReactNode }

export interface AuthContextType {
  token: string | null
  user: User | null
  isLoading: boolean
  error: string | null

  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

type TokenPayload = {
  id?: unknown;
  email?: unknown;
  exp?: unknown;
};

const decodeToken = (token: string): User | null => {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;

    const normalizedPayload = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decodedPayload = JSON.parse(atob(normalizedPayload)) as TokenPayload;

    if (
      typeof decodedPayload.id !== 'string' ||
      typeof decodedPayload.email !== 'string' ||
      (typeof decodedPayload.exp === 'number' && decodedPayload.exp * 1000 <= Date.now())
    ) {
      return null;
    }

    return { id: decodedPayload.id, email: decodedPayload.email };
  } catch {
    return null;
  }
};


export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkAuth = () => {
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      const decodedUser = decodeToken(savedToken);

      if (decodedUser) {
        setToken(savedToken);
        setUser(decodedUser);
      } else {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
      }
    }
    setIsLoading(false);
  };

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/auth/login`,
        { email, password }
      );

      const newToken = response.data.response.token;
      const newUser = response.data.response.user;

      setToken(newToken);
      setUser(newUser);
      localStorage.setItem('token', newToken);
    } catch (err) {
      const error = err as AxiosError<{ error?: { message?: string } }>;
      const errorMsg = error.response?.data?.error?.message || 'Login failed';
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/auth/signup`,
        { email, password }
      );

      const newToken = response.data.response.token;
      const newUser = response.data.response.user;

      setToken(newToken);
      setUser(newUser);
      localStorage.setItem('token', newToken);
    } catch (err) {
      const error = err as AxiosError<{ error?: { message?: string } }>;
      const errorMsg = error.response?.data?.error?.message || 'Signup failed';
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const value: AuthContextType = {
    token,
    user,
    isLoading,
    error,
    login,
    signup,
    logout,
    checkAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
