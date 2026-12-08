import { HealthCheckResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const apiService = {
  /**
   * Check backend health status
   */
  async getHealth(): Promise<HealthCheckResponse> {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) {
      throw new Error(`API health check failed with status: ${response.status}`);
    }
    return response.json();
  },
};
