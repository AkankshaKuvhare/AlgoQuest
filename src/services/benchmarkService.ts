import {
  BenchmarkDataRow,
  BenchmarkRunRequest,
  BenchmarkRunResponse,
} from '../types';
import { parseApiResponse } from './api';
import { authService } from './auth';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const benchmarkService = {
  /**
   * Execute a single benchmark run for the given text size, pattern size, dataset type, and algorithms.
   * Reuses the existing backend /api/benchmark/run endpoint.
   */
  async runBenchmark(payload: BenchmarkRunRequest): Promise<BenchmarkRunResponse> {
    const token = authService.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/benchmark/run`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    return parseApiResponse<BenchmarkRunResponse>(
      response,
      'Benchmark execution failed. Please verify your parameters.'
    );
  },

  /**
   * Serializes benchmark rows into RFC 4180 CSV text.
   */
  toCsv(rows: BenchmarkDataRow[]): string {
    const headers = [
      'dataset_type',
      'input_size',
      'pattern_size',
      'algorithm',
      'execution_time_ms',
      'comparisons',
      'shifts',
      'matches',
    ];

    const escapeCell = (value: string | number): string => {
      const str = String(value);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const lines = [headers.join(',')];
    for (const row of rows) {
      lines.push(
        [
          row.dataset_type,
          row.text_size,
          row.pattern_size,
          row.algorithm,
          row.execution_time,
          row.comparisons,
          row.shifts,
          row.matches,
        ]
          .map(escapeCell)
          .join(',')
      );
    }
    return lines.join('\n');
  },
};
