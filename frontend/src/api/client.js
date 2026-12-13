import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refresh = sessionStorage.getItem("refresh_token");
      if (refresh) {
        try {
          const { data } = await axios.post("/api/auth/refresh/", { refresh });
          sessionStorage.setItem("access_token", data.access);
          original.headers.Authorization = `Bearer ${data.access}`;
          return api(original);
        } catch {
          sessionStorage.removeItem("access_token");
          sessionStorage.removeItem("refresh_token");
          sessionStorage.removeItem("user");
          window.location.href = "/login";
        }
      }
    }
    error.userMessage = getFriendlyError(error);
    return Promise.reject(error);
  }
);


export function getFriendlyError(error, fallback = "Something went wrong. Please try again later.") {
  if (!error) return fallback;
  if (!error.response) {
    return "Unable to reach the server. Please check your connection and try again.";
  }
  const status = error.response.status;
  const data = error.response.data;
  const detail = typeof data?.detail === "string" ? data.detail : "";
  const raw = detail || (typeof data === "string" ? data : JSON.stringify(data || ""));
  if (/timed out|timeout|max retries|httpsconnectionpool|connectionerror|connecttimeouterror/i.test(raw) || status >= 502) {
    return "The payment or external service is temporarily unavailable. Please try again in a moment.";
  }
  if (status === 500) return "Something went wrong on our end. Please try again later.";
  if (status === 401) return "Your session has expired. Please log in again.";
  if (status === 403) return "You do not have permission to perform this action.";
  if (status === 404) return "The requested item could not be found.";
  if (detail && detail.length < 140 && !detail.includes("Traceback")) return detail;
  if (data && typeof data === "object" && !Array.isArray(data)) {
    const firstKey = Object.keys(data)[0];
    const firstVal = data[firstKey];
    if (Array.isArray(firstVal) && typeof firstVal[0] === "string") return firstVal[0];
  }
  return fallback;
}

export default api;
