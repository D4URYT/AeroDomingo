import { api, getStoredApiToken, setApiToken } from "./api/client.js";
import {
  buildAuthForm,
  buildCrewForm,
  buildCustomerForm,
  buildFleetForm,
  buildFlightForm,
  buildProfileForm,
  buildReservationForm,
  buildReservationServiceForm
} from "./components/forms.js";
import {
  avatarMarkup,
  hasPermission,
  renderAlerts,
  renderAuthSummary,
  renderCustomers,
  renderDashboardPanels,
  renderFlights,
  renderFleet,
  renderHeroStats,
  renderMap,
  renderProfilePermissions,
  renderProfileSummary,
  renderReportMetrics,
  renderReports,
  renderReservations,
  renderRoleOptions,
  renderSecurity,
  renderTransactions,
  renderCrew
} from "./components/renderers.js";
import { store } from "./state/store.js";

const titleMap = {
  dashboard: "Resumen ejecutivo",
  flights: "Centro de vuelos",
  reservations: "Gestión de reservas",
  customers: "Base de clientes",
  fleet: "Control de flota",
  crew: "Tripulación y cumplimiento",
  security: "Seguridad operativa",
  reports: "Reportes ejecutivos",
  profile: "Mi perfil"
};

const modalConfig = {
  auth: {
    title: "Iniciar sesión",
    eyebrow: "Acceso seguro",
    permission: "security",
    build: (container) => buildAuthForm(container, { prefix: "modal-auth" })
  },
  flight: {
    title: "Nuevo vuelo",
    eyebrow: "Operaciones",
    permission: "vuelos",
    build: (container, data) => buildFlightForm(container, data)
  },
  reservation: {
    title: "Nueva reserva",
    eyebrow: "Boletos y clases",
    permission: "reservas",
    build: (container, data) => buildReservationForm(container, data)
  },
  "reservation-service": {
    title: "Agregar servicio complementario",
    eyebrow: "Equipaje y extras",
    permission: "reservas",
    build: (container, data) => buildReservationServiceForm(container, data)
  },
  customer: {
    title: "Nuevo cliente",
    eyebrow: "CRM y fidelización",
    permission: "clientes",
    build: (container) => buildCustomerForm(container)
  },
  fleet: {
    title: "Registrar mantenimiento",
    eyebrow: "Disponibilidad de flota",
    permission: "flota",
    build: (container, data) => buildFleetForm(container, data)
  },
  crew: {
    title: "Asignar tripulación",
    eyebrow: "Personal y cumplimiento",
    permission: "tripulación",
    build: (container, data) => buildCrewForm(container, data)
  },
  profile: {
    title: "Editar perfil",
    eyebrow: "Mi cuenta",
    permission: "dashboard",
    build: (container) => buildProfileForm(container, store.currentUser)
  }
};

const refs = {};
let activeModal = "";

function getFormData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function showToast(message, isError = false) {
  const toast = refs.toast;
  toast.textContent = message;
  toast.style.background = isError ? "rgba(136, 24, 24, 0.95)" : "rgba(12, 23, 35, 0.95)";
  toast.classList.add("visible");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("visible"), 2600);
}

function getSectionPermission(sectionId) {
  const permissionMap = {
    dashboard: "dashboard",
    flights: "vuelos",
    reservations: "reservas",
    customers: "clientes",
    fleet: "flota",
    crew: "tripulación",
    security: "seguridad",
    reports: "reportes",
    profile: "dashboard"
  };

  return permissionMap[sectionId] || sectionId;
}

function updateSessionChip() {
  if (!refs.sessionChip) {
    return;
  }

  if (!store.currentUser) {
    refs.sessionChip.innerHTML = "Sesión no iniciada";
    return;
  }

  refs.sessionChip.innerHTML = `
    ${avatarMarkup(store.currentUser, "avatar avatar-sm")}
    <span>${store.currentUser.displayName}</span>
  `;
}

function updateProfileDock() {
  if (!refs.profileDockAvatar || !refs.profileDockName || !refs.profileDockRole) {
    return;
  }

  if (!store.currentUser) {
    refs.profileDockAvatar.innerHTML = "";
    refs.profileDockName.textContent = "Usuario";
    refs.profileDockRole.textContent = "Sin sesión";
    return;
  }

  refs.profileDockAvatar.innerHTML = avatarMarkup(store.currentUser, "avatar avatar-md");
  refs.profileDockName.textContent = store.currentUser.displayName;
  refs.profileDockRole.textContent = store.currentUser.roleLabel;
}

function updateShellVisibility() {
  const authenticated = Boolean(store.currentUser);
  refs.authGate.classList.toggle("hidden", authenticated);
  refs.appShell.classList.toggle("shell-hidden", !authenticated);
}

function setAuthError(message = "") {
  if (!message) {
    refs.authError.textContent = "";
    refs.authError.classList.add("hidden");
    return;
  }

  refs.authError.textContent = message;
  refs.authError.classList.remove("hidden");
}

function applyAccessControl() {
  document.querySelectorAll(".nav-link").forEach((button) => {
    const allowed = hasPermission(store.currentUser, getSectionPermission(button.dataset.section));
    button.disabled = !allowed;
    button.classList.toggle("disabled", !allowed);
  });

  document.querySelectorAll(".section-create-btn").forEach((button) => {
    const key = button.dataset.modal;
    const permission = modalConfig[key]?.permission;
    const allowed = hasPermission(store.currentUser, permission);
    button.disabled = !allowed;
    button.classList.toggle("disabled", !allowed);
  });
}

async function reloadData(message) {
  const payload = await api.getBootstrap();
  store.setData(payload);
  renderApp();
  if (message) {
    showToast(message);
  }
}

function switchSection(sectionId) {
  const allowed = hasPermission(store.currentUser, getSectionPermission(sectionId));
  if (!allowed) {
    showToast("Ese módulo requiere iniciar sesión con un rol autorizado.", true);
    return;
  }

  document.querySelectorAll(".section").forEach((section) => {
    section.classList.toggle("active", section.id === sectionId);
  });

  document.querySelectorAll(".nav-link").forEach((button) => {
    button.classList.toggle("active", button.dataset.section === sectionId);
  });

  refs.sectionTitle.textContent = titleMap[sectionId];
}

function openModal(key) {
  const config = modalConfig[key];
  if (!config) {
    return;
  }

  if (!hasPermission(store.currentUser, config.permission)) {
    showToast("No tienes permisos para esta acción.", true);
    return;
  }

  activeModal = key;
  refs.modalEyebrow.textContent = config.eyebrow;
  refs.modalTitle.textContent = config.title;
  refs.modalForm.innerHTML = "";
  config.build(refs.modalForm, store.data);
  refs.modalBackdrop.classList.remove("hidden");
}

function closeModal() {
  activeModal = "";
  refs.modalBackdrop.classList.add("hidden");
  refs.modalForm.innerHTML = "";
}

function bindNavigation() {
  document.querySelectorAll(".nav-link").forEach((button) => {
    button.addEventListener("click", () => switchSection(button.dataset.section));
  });
}

function bindReset() {
  refs.resetButton?.addEventListener("click", async () => {
    try {
      if (store.authToken) {
        await api.logout().catch(() => {});
      }
      store.setAuthToken("");
      store.setCurrentUser(null);
      setApiToken("");
      await api.resetDemo();
      await reloadData("Datos demo restablecidos.");
      updateShellVisibility();
    } catch (error) {
      showToast(error.message, true);
    }
  });
}

async function performLogout() {
  try {
    if (store.authToken) {
      await api.logout().catch(() => {});
    }
  } finally {
    store.setAuthToken("");
    store.setCurrentUser(null);
    setApiToken("");
    updateShellVisibility();
    switchSection("dashboard");
    showToast("Sesión cerrada.");
  }
}

function bindLogout() {
  refs.logoutButton?.addEventListener("click", performLogout);
  refs.profileLogoutButton?.addEventListener("click", performLogout);
}

function bindModalActions() {
  refs.modalCloseButton?.addEventListener("click", closeModal);
  refs.modalBackdrop?.addEventListener("click", (event) => {
    if (event.target === refs.modalBackdrop) {
      closeModal();
    }
  });

  document.querySelectorAll(".section-create-btn").forEach((button) => {
    button.addEventListener("click", () => openModal(button.dataset.modal));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !refs.modalBackdrop.classList.contains("hidden")) {
      closeModal();
    }
  });
}

function fillAuthForm(form, username, password) {
  const userInput = form.querySelector('input[name="username"]');
  const passwordInput = form.querySelector('input[name="password"]');

  if (userInput) {
    userInput.value = username;
  }

  if (passwordInput) {
    passwordInput.value = password;
  }
}

function bindDemoCredentials() {
  document.querySelectorAll(".demo-credential").forEach((button) => {
    button.addEventListener("click", () => {
      fillAuthForm(refs.authGateForm, button.dataset.demoUser, button.dataset.demoPassword);
    });
  });
}

function bindProfileDock() {
  refs.profileDock?.addEventListener("click", () => switchSection("profile"));
  refs.sessionChip?.addEventListener("click", () => switchSection("profile"));
}

async function submitModalForm(event) {
  event.preventDefault();

  try {
    const payload = getFormData(refs.modalForm);

    if (activeModal === "auth") {
      const session = await api.login(payload);
      store.setAuthToken(session.token);
      store.setCurrentUser(session.user);
      setApiToken(session.token);
      if (session.snapshot) {
        store.setData(session.snapshot);
        renderApp();
      }
      closeModal();
      showToast(`Sesión iniciada como ${session.user.roleLabel}.`);
      updateShellVisibility();
      switchSection("dashboard");
      return;
    }

    if (activeModal === "profile") {
      const response = await api.updateProfile(payload);
      store.setCurrentUser(response.user);
      if (response.snapshot) {
        store.setData(response.snapshot);
      }
      renderApp();
      closeModal();
      showToast("Perfil actualizado.");
      switchSection("profile");
      return;
    }

    if (activeModal === "flight") {
      await api.createFlight(payload);
      closeModal();
      await reloadData("Vuelo programado correctamente.");
      return;
    }

    if (activeModal === "reservation") {
      payload.extraBaggage = Number(payload.extraBaggage || 0);
      await api.createReservation(payload);
      closeModal();
      await reloadData("Reserva creada correctamente.");
      return;
    }

    if (activeModal === "reservation-service") {
      await api.addReservationService(payload.reservationId, {
        extraBaggage: Number(payload.extraBaggage || 0),
        serviceName: payload.serviceName
      });
      closeModal();
      await reloadData("Servicio complementario agregado a la reserva.");
      return;
    }

    if (activeModal === "customer") {
      await api.createCustomer(payload);
      closeModal();
      await reloadData("Cliente agregado al CRM.");
      return;
    }

    if (activeModal === "fleet") {
      await api.createMaintenance(payload);
      closeModal();
      await reloadData("Estado de aeronave actualizado.");
      return;
    }

    if (activeModal === "crew") {
      await api.assignCrew(payload);
      closeModal();
      await reloadData("Asignación de tripulación registrada.");
    }
  } catch (error) {
    showToast(error.message, true);
  }
}

async function submitAuthGateForm(event) {
  event.preventDefault();

  try {
    setAuthError("");
    const session = await api.login(getFormData(refs.authGateForm));
    store.setAuthToken(session.token);
    store.setCurrentUser(session.user);
    setApiToken(session.token);
    if (session.snapshot) {
      store.setData(session.snapshot);
      renderApp();
    }
    showToast(`Sesión iniciada como ${session.user.roleLabel}.`);
    updateShellVisibility();
    switchSection("dashboard");
  } catch (error) {
    setAuthError(error.message || "No fue posible iniciar sesión.");
    showToast(error.message, true);
  }
}

async function restoreSession() {
  const storedToken = getStoredApiToken();
  if (!storedToken) {
    return false;
  }

  try {
    store.setAuthToken(storedToken);
    setApiToken(storedToken);
    const payload = await api.getBootstrap();
    if (!payload.currentUser) {
      throw new Error("Sesión expirada");
    }

    store.setData(payload);
    renderApp();
    switchSection("dashboard");
    return true;
  } catch (_error) {
    store.setAuthToken("");
    store.setCurrentUser(null);
    setApiToken("");
    return false;
  }
}

function bindReservationActions() {
  refs.reservationList?.addEventListener("click", async (event) => {
    const trigger = event.target.closest("button[data-action]");
    if (!trigger) {
      return;
    }

    try {
      if (trigger.dataset.action === "checkin") {
        await api.checkInReservation(trigger.dataset.id);
        await reloadData("Check-in realizado y pase de abordar emitido.");
      }

      if (trigger.dataset.action === "cancel-reservation") {
        await api.cancelReservation(trigger.dataset.id);
        await reloadData("Reserva cancelada con penalización aplicada.");
      }
    } catch (error) {
      showToast(error.message, true);
    }
  });
}

function renderApp() {
  const data = store.data;
  renderHeroStats(refs.heroStats, data.metrics);
  renderMap(refs.map, data.flights);
  renderAlerts(refs.alertsList, data.alerts);
  renderDashboardPanels(refs.dashboardPanels, data);
  renderFlights(refs.flightList, data.flights, data.fleet, data.crew);
  renderReservations(refs.reservationList, data.reservations, data.customers, data.flights);
  renderCustomers(refs.customerList, data.customers);
  renderFleet(refs.fleetList, data.fleet);
  renderCrew(refs.crewList, data.crew);
  renderAuthSummary(refs.authSummary, store.currentUser);
  renderSecurity(refs.securitySummary, data.roles, store.role);
  renderTransactions(refs.transactionList, data.transactions);
  renderReportMetrics(refs.reportMetrics, data.metrics);
  renderReports(refs.reportList, data.reports);
  renderProfileSummary(refs.profileSummary, store.currentUser);
  renderProfilePermissions(refs.profilePermissions, store.currentUser);
  renderRoleOptions(refs.roleSelect, data.roles, store.role);
  buildAuthForm(refs.authGateForm, { prefix: "gate-auth" });
  updateSessionChip();
  updateProfileDock();
  updateShellVisibility();
  applyAccessControl();
}

function cacheRefs() {
  refs.sectionTitle = document.querySelector("#section-title");
  refs.authGate = document.querySelector("#auth-gate");
  refs.appShell = document.querySelector("#app-shell");
  refs.authGateForm = document.querySelector("#auth-gate-form");
  refs.authError = document.querySelector("#auth-error");
  refs.resetButton = document.querySelector("#reset-data-btn");
  refs.logoutButton = document.querySelector("#logout-btn");
  refs.profileLogoutButton = document.querySelector("#profile-logout-btn");
  refs.sessionChip = document.querySelector("#session-chip");
  refs.profileDock = document.querySelector("#profile-dock");
  refs.profileDockAvatar = document.querySelector("#profile-dock-avatar");
  refs.profileDockName = document.querySelector("#profile-dock-name");
  refs.profileDockRole = document.querySelector("#profile-dock-role");
  refs.roleSelect = document.querySelector("#role-select");
  refs.heroStats = document.querySelector("#hero-stats");
  refs.map = document.querySelector("#map");
  refs.alertsList = document.querySelector("#alerts-list");
  refs.dashboardPanels = document.querySelector("#dashboard-panels");
  refs.flightList = document.querySelector("#flight-list");
  refs.reservationList = document.querySelector("#reservation-list");
  refs.customerList = document.querySelector("#customer-list");
  refs.fleetList = document.querySelector("#fleet-list");
  refs.crewList = document.querySelector("#crew-list");
  refs.authSummary = document.querySelector("#auth-summary");
  refs.securitySummary = document.querySelector("#security-summary");
  refs.transactionList = document.querySelector("#transaction-list");
  refs.reportMetrics = document.querySelector("#report-metrics");
  refs.reportList = document.querySelector("#report-list");
  refs.profileSummary = document.querySelector("#profile-summary");
  refs.profilePermissions = document.querySelector("#profile-permissions");
  refs.modalBackdrop = document.querySelector("#modal-backdrop");
  refs.modalEyebrow = document.querySelector("#modal-eyebrow");
  refs.modalTitle = document.querySelector("#modal-title");
  refs.modalForm = document.querySelector("#modal-form");
  refs.modalCloseButton = document.querySelector("#modal-close-btn");
  refs.toast = document.querySelector("#toast");
}

function renderInitialAuthGate() {
  buildAuthForm(refs.authGateForm, { prefix: "gate-auth" });
}

export async function initApp() {
  cacheRefs();
  renderInitialAuthGate();
  bindNavigation();
  bindDemoCredentials();
  bindReset();
  bindLogout();
  bindProfileDock();
  bindModalActions();
  refs.modalForm?.addEventListener("submit", submitModalForm);
  refs.authGateForm?.addEventListener("submit", submitAuthGateForm);
  bindReservationActions();

  try {
    const restored = await restoreSession();
    if (!restored) {
      await reloadData();
      updateShellVisibility();
    }
  } catch (error) {
    renderInitialAuthGate();
    updateShellVisibility();
    showToast(error.message || "No fue posible conectar con el backend.", true);
    console.error(error);
  }
}
