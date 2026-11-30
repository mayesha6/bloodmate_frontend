import { ApiResponse } from "@/types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const TOKEN_STORAGE_KEY = "bloodmate_access_token";

export class ApiError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const tokenStorage = {
  get: (): string | null =>
    typeof window !== "undefined" ? localStorage.getItem(TOKEN_STORAGE_KEY) : null,
  set: (token: string) => {
    if (typeof window !== "undefined") {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
  },
  clear: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  },
};

async function tryRefreshAccessToken(): Promise<string | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiResponse<{ accessToken?: string }>;
    const newToken = json?.data?.accessToken;
    if (newToken) {
      tokenStorage.set(newToken);
      return newToken;
    }
    return null;
  } catch {
    return null;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { skipAuthRetry?: boolean } = {}
): Promise<ApiResponse<T>> {
  const { skipAuthRetry, headers, body, ...rest } = options;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const token = tokenStorage.get();

  const mergedHeaders: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(headers as Record<string, string>),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    body,
    headers: mergedHeaders,
    credentials: "include",
  });

  if (response.status === 401 && !skipAuthRetry && !path.startsWith("/auth/")) {
    const refreshed = await tryRefreshAccessToken();
    if (refreshed) {
      return apiFetch<T>(path, { ...options, skipAuthRetry: true });
    }
    tokenStorage.clear();
  }

  const payload = await response.json().catch(() => ({
    success: false,
    message: "Unexpected server response",
  }));

  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload?.message || `Request failed (${response.status})`
    );
  }

  return payload as ApiResponse<T>;
}

export function buildFormDataWithJson(
  data: Record<string, unknown>,
  file?: File | null,
  fileField = "picture"
): FormData {
  const formData = new FormData();
  formData.append("data", JSON.stringify(data));
  if (file) {
    formData.append(fileField, file);
  }
  return formData;
}
