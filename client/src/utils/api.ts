/**
 * Helper for API endpoint URLs.
 * Uses VITE_API_URL environment variable if set (for separate frontend/backend deployments),
 * otherwise defaults to relative /api paths (for local dev proxy or single-service deployments).
 */
export const API_BASE_URL = (((import.meta as any).env?.VITE_API_URL as string) || '').replace(/\/$/, '');

export function getApiUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${cleanPath}`;
}
