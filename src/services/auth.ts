import { AuthResponse, LoginPayload, RegisterPayload, UserProfile } from '../types';
import { parseApiResponse } from './api';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'pattern_quest_auth_token';

export const authService = {
  /**
   * Register a new challenger
   */
  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    return parseApiResponse<AuthResponse>(
      response,
      'Registration failed. Please check your details.'
    );
  },

  /**
   * Authenticate challenger login
   */
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    return parseApiResponse<AuthResponse>(
      response,
      'Login failed. Invalid username/email or password.'
    );
  },

  /**
   * Fetch current authenticated user's profile
   */
  async getMe(token: string): Promise<UserProfile> {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return parseApiResponse<UserProfile>(response, 'Session expired or invalid.');
  },

  /**
   * Token storage utilities
   */
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  saveToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  },

  clearToken(): void {
    localStorage.removeItem(TOKEN_KEY);
  },
};
