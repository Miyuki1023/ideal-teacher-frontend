import axios, { AxiosError } from "axios";

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

if (!apiUrl && process.env.NODE_ENV === "production") {
  throw new Error("NEXT_PUBLIC_API_URL es obligatorio en producción");
}

const instance = axios.create({
  baseURL: apiUrl || "http://localhost:4000/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

instance.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem("ideal-teacher-auth");
      if (raw) {
        const parsed = JSON.parse(raw) as { state?: { token?: string | null } };
        const token = parsed?.state?.token;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
    } catch {
      // Ignore malformed storage
    }
  }
  return config;
});

instance.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string | string[] }>) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      const url = error.config?.url ?? "";
      const isAuthAction =
        url.includes("/auth/login") ||
        url.includes("/auth/register") ||
        url.includes("/users/me/password");
      if (!isAuthAction) {
        window.localStorage.removeItem("ideal-teacher-auth");
      }
    }
    return Promise.reject(error);
  },
);

export function extractApiError(
  error: unknown,
  fallback = "Ocurrió un error inesperado. Inténtalo de nuevo.",
): string {
  if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
    const msg = error.response?.data?.message;
    if (Array.isArray(msg) && msg.length > 0) {
      return msg.join(". ");
    }
    if (typeof msg === "string" && msg.trim().length > 0) {
      return msg;
    }
    if (error.code === "ERR_NETWORK") {
      return "No se pudo conectar con el servidor. Verifica que la API esté activa.";
    }
  }
  return fallback;
}

export default instance;
