import { environment } from '../../environments/environment';

export const API_BASE_URL = environment.apiBaseUrl.replace(/\/$/, '');
export const API_ORIGIN = API_BASE_URL.startsWith('http') ? new URL(API_BASE_URL).origin : '';

export function apiUrl(path: string): string {
  return `${API_BASE_URL}/${path.replace(/^\/+/, '')}`;
}

export function apiResourceUrl(url: string): string {
  return API_ORIGIN && url.startsWith('/') ? `${API_ORIGIN}${url}` : url;
}

export function isApiRequest(url: string): boolean {
  return url === API_BASE_URL || url.startsWith(`${API_BASE_URL}/`);
}
