import { HealthCheckResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

function extractErrorDetail(parsed: unknown): string | null {
  if (!parsed || typeof parsed !== 'object') return null;
  const detail = (parsed as { detail?: unknown }).detail;
  if (typeof detail === 'string' && detail.trim()) {
    return detail;
  }
  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) =>
        item && typeof item === 'object' && 'msg' in item
          ? String((item as { msg: unknown }).msg)
          : null
      )
      .filter((msg): msg is string => Boolean(msg));
    if (messages.length > 0) {
      return messages.join('; ');
    }
  }
  return null;
}

function isJsonContentType(contentType: string): boolean {
  const lower = contentType.toLowerCase();
  return lower.includes('application/json') || lower.includes('+json');
}

function isHtmlBody(rawText: string): boolean {
  return /^\s*(<!doctype\s+html|<html[\s>])/i.test(rawText);
}

/**
 * Safely reads and validates HTTP API responses before JSON parsing.
 * Prevents raw SyntaxError crashes on HTML proxy pages, empty bodies,
 * 500/502 errors, or malformed JSON.
 */
export async function parseApiResponse<T>(
  response: Response,
  fallbackErrorMessage: string
): Promise<T> {
  const contentType = response.headers.get('content-type') || '';
  const expectsJson = isJsonContentType(contentType);

  let rawText = '';
  try {
    rawText = await response.text();
  } catch {
    throw new Error(`${fallbackErrorMessage} (Failed to read response body).`);
  }

  let parsed: unknown = null;
  let jsonParseFailed = false;

  if (expectsJson && rawText.trim().length > 0) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      jsonParseFailed = true;
    }
  }

  if (!response.ok) {
    const detail = extractErrorDetail(parsed);
    if (detail) {
      throw new Error(detail);
    }
    if (response.status === 502 || response.status === 503 || response.status === 504) {
      throw new Error(
        `Backend service unavailable (HTTP ${response.status}). Please ensure the API server is running.`
      );
    }
    if (!expectsJson && isHtmlBody(rawText)) {
      throw new Error(
        `Server error (HTTP ${response.status}): Received an HTML error page instead of JSON.`
      );
    }
    if (jsonParseFailed) {
      throw new Error(
        `Server returned malformed JSON (HTTP ${response.status}). ${fallbackErrorMessage}`
      );
    }
    if (response.status >= 500) {
      throw new Error(`Internal server error (HTTP ${response.status}). Please try again later.`);
    }
    throw new Error(`${fallbackErrorMessage} (HTTP ${response.status}).`);
  }

  if (rawText.trim().length === 0) {
    throw new Error('Server returned an empty response where JSON was expected.');
  }

  if (!expectsJson) {
    if (isHtmlBody(rawText)) {
      throw new Error(
        'Received an HTML page instead of JSON. Please verify the API URL or backend proxy.'
      );
    }
    throw new Error(
      `Expected JSON response from server, received '${contentType || 'unknown content-type'}'.`
    );
  }

  if (jsonParseFailed || parsed === null) {
    throw new Error('Server returned invalid JSON payload.');
  }

  return parsed as T;
}

export const apiService = {
  /**
   * Check backend health status
   */
  async getHealth(): Promise<HealthCheckResponse> {
    const response = await fetch(`${API_BASE_URL}/health`);
    return parseApiResponse<HealthCheckResponse>(
      response,
      'API health check failed.'
    );
  },
};
