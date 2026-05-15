function resolveApiBase() {
  if (window.AERODOMINGO_API_BASE) {
    return window.AERODOMINGO_API_BASE;
  }

  if (window.location.protocol === "file:") {
    return "http://localhost:4000/api";
  }

  return `${window.location.origin}/api`;
}

const API_BASE = resolveApiBase();
let authToken = "";
const SESSION_STORAGE_KEY = "aerodomingo_auth_token";

export function setApiToken(token) {
  authToken = token || "";

  if (authToken) {
    window.localStorage.setItem(SESSION_STORAGE_KEY, authToken);
    return;
  }

  window.localStorage.removeItem(SESSION_STORAGE_KEY);
}

export function getStoredApiToken() {
  return window.localStorage.getItem(SESSION_STORAGE_KEY) || "";
}

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(authToken ? { "x-auth-token": authToken } : {}),
        ...(options.headers || {})
      },
      ...options
    });
  } catch (error) {
    throw new Error(
      "No fue posible conectar con el backend. Si abriste index.html directamente, inicia la API en http://localhost:4000 o usa Docker Compose."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "No se pudo completar la solicitud");
  }

  return data;
}

export const api = {
  login: (payload) => request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  getCurrentUser: () => request("/auth/me"),
  logout: () => request("/auth/logout", { method: "POST" }),
  updateProfile: (payload) => request("/auth/profile", { method: "POST", body: JSON.stringify(payload) }),
  getBootstrap: () => request("/bootstrap"),
  createFlight: (payload) => request("/flights", { method: "POST", body: JSON.stringify(payload) }),
  createReservation: (payload) => request("/reservations", { method: "POST", body: JSON.stringify(payload) }),
  addReservationService: (id, payload) => request(`/reservations/${id}/services`, { method: "POST", body: JSON.stringify(payload) }),
  cancelReservation: (id) => request(`/reservations/${id}/cancel`, { method: "POST" }),
  checkInReservation: (id) => request(`/reservations/${id}/check-in`, { method: "POST" }),
  createCustomer: (payload) => request("/customers", { method: "POST", body: JSON.stringify(payload) }),
  createMaintenance: (payload) => request("/fleet/maintenance", { method: "POST", body: JSON.stringify(payload) }),
  assignCrew: (payload) => request("/crew/assignments", { method: "POST", body: JSON.stringify(payload) }),
  resetDemo: () => request("/reset", { method: "POST" })
};
