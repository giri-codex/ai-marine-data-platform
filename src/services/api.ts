const LOCAL_API_URL = "http://localhost:5000";
const API_URL = import.meta.env.VITE_API_URL || LOCAL_API_URL;

export const DATA_RUNS_CHANGED_EVENT = "data-runs:changed";

const notifyDataRunsChanged = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(DATA_RUNS_CHANGED_EVENT));
  }
};

async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/v1${endpoint}`, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch (error) {
    throw error;
  }

  let data: any = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    throw new Error(data?.error || data?.message || `API request failed (${res.status})`);
  }

  return data;
}

// Data Runs
export const dataRunsApi = {
  getAll: (params?: { status?: string; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.status) query.append("status", params.status);
    if (params?.limit) query.append("limit", String(params.limit));
    const qs = query.toString();
    return apiFetch(`/data-runs${qs ? `?${qs}` : ""}`);
  },
  create: async (data: {
    name: string;
    type: string;
    status?: string;
    fileSize?: number;
    recordsProcessed?: number;
    metadata?: Record<string, any>;
  }) => {
    const response = await apiFetch("/data-runs", { method: "POST", body: JSON.stringify(data) });
    notifyDataRunsChanged();
    return response;
  },
  update: async (id: string, data: { status?: string }) => {
    const response = await apiFetch(`/data-runs/${id}`, { method: "PATCH", body: JSON.stringify(data) });
    notifyDataRunsChanged();
    return response;
  },
};

// System Logs
export const systemLogsApi = {
  getAll: (limit = 15) => apiFetch(`/system-logs?limit=${limit}`),
  create: (data: {
    eventType: string;
    severity?: string;
    message: string;
    component?: string;
  }) => apiFetch("/system-logs", { method: "POST", body: JSON.stringify(data) }),
};

// Data Approvals
export const dataApprovalsApi = {
  getAll: (limit = 10) => apiFetch(`/data-approvals?limit=${limit}`),
};

// Health check (returns true only when backend is reachable and DB is connected)
export const healthApi = {
  check: async () => {
    try {
      const res = await fetch(`${API_URL}/health`, { credentials: "include" });
      if (!res.ok) return false;

      const payload = await res.json().catch(() => null);
      if (payload?.services?.database) {
        return payload.services.database === "connected";
      }

      return true;
    } catch {
      return false;
    }
  },
};

export default apiFetch;
