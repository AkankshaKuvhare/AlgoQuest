import { AlgorithmExecutionResult, AlgorithmRunRequest } from '../types';
import { authService } from './auth';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const algorithmService = {
  /**
   * Run a string matching algorithm through the backend engine.
   * Automatically attaches bearer token if user is logged in.
   */
  async runAlgorithm(payload: AlgorithmRunRequest): Promise<AlgorithmExecutionResult> {
    const token = authService.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/algorithm/run`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || 'Algorithm execution failed. Please verify your input.');
    }

    return data as AlgorithmExecutionResult;
  },
};
