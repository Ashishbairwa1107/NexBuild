const RAW_BASE = (import.meta.env.VITE_API_URL || '/api').trim();
const API_BASE = RAW_BASE.replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = 15000;

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;
  constructor(message: string, status: number, code = 'API_ERROR', details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getToken(): string | null {
  try {
    return localStorage.getItem('techmind_token');
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem('techmind_token', token);
    else localStorage.removeItem('techmind_token');
  } catch {
    // Ignore storage quota/privacy failures
  }
}

function normalizeNetworkError(err: unknown): ApiError {
  if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
    return new ApiError(
      'This app must be opened through the dev server (http://localhost:5173), not as a local file.',
      0,
      'INVALID_ORIGIN'
    );
  }
  if (err instanceof DOMException && err.name === 'AbortError') {
    return new ApiError(
      'Request timed out. The backend server may be overloaded or unreachable.',
      0,
      'TIMEOUT'
    );
  }
  const isCrossOrigin = /^https?:\/\//i.test(API_BASE);
  const message = isCrossOrigin
    ? `Unable to reach the backend API at ${API_BASE}. Check that the server is running and CORS allows ${window.location.origin}.`
    : 'Backend server unavailable. Make sure the backend is running on http://localhost:5000 and open the app via http://localhost:5173.';
  return new ApiError(message, 0, 'NETWORK_ERROR');
}

function friendlyStatusMessage(status: number, serverMessage?: string): string {
  if (serverMessage && !/^Request failed/.test(serverMessage)) {
    return serverMessage;
  }
  switch (status) {
    case 400:
      return 'Please check your input and try again.';
    case 401:
      return 'Invalid credentials or expired session. Please sign in again.';
    case 403:
      return 'Access denied. You do not have permission for this action.';
    case 404:
      return 'The requested API endpoint or resource was not found.';
    case 409:
      return 'An account or record with that value already exists.';
    case 429:
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 502:
    case 504:
      return 'Backend server unavailable (proxy could not connect to http://localhost:5000).';
    case 503:
      return 'Database or backend service is temporarily unavailable. Please try again.';
    default:
      return status >= 500
        ? 'Internal server error. Please try again later.'
        : `Request failed (${status}).`;
  }
}

export async function apiRequest<T = any>(
  path: string,
  options: RequestInit & { body?: any; isFormData?: boolean } = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!options.isFormData && options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${normalizedPath}`, {
      ...options,
      credentials: 'include',
      signal: options.signal || controller.signal,
      headers: { ...headers, ...(options.headers as Record<string, string>) },
      body: options.isFormData
        ? options.body
        : options.body !== undefined
        ? JSON.stringify(options.body)
        : undefined,
    });
  } catch (err) {
    clearTimeout(timeout);
    throw normalizeNetworkError(err);
  } finally {
    clearTimeout(timeout);
  }

  const contentType = res.headers.get('content-type') || '';
  const text = await res.text();
  let data: any = null;

  if (text) {
    if (contentType.includes('application/json')) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    } else if (res.ok && contentType.includes('text/html')) {
      throw new ApiError(
        'API endpoint returned HTML instead of JSON. Verify the frontend proxy or VITE_API_URL points to the backend server.',
        502,
        'MISCONFIGURED_PROXY'
      );
    } else {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    }
  }

  if (!res.ok) {
    const msg = friendlyStatusMessage(res.status, data?.error);
    const code = res.status === 502 || res.status === 504 ? 'BACKEND_UNREACHABLE' : 'HTTP_ERROR';
    throw new ApiError(msg, res.status, code, data?.details);
  }

  return data as T;
}

export const api = {
  get: <T = any>(path: string) => apiRequest<T>(path, { method: 'GET' }),
  post: <T = any>(path: string, body?: any) => apiRequest<T>(path, { method: 'POST', body }),
  patch: <T = any>(path: string, body?: any) => apiRequest<T>(path, { method: 'PATCH', body }),
  delete: <T = any>(path: string) => apiRequest<T>(path, { method: 'DELETE' }),
  upload: <T = any>(path: string, formData: FormData) =>
    apiRequest<T>(path, { method: 'POST', body: formData, isFormData: true }),
};
