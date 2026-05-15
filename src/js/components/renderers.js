import { currency, percent, sentenceCase, shortDateTime } from "../utils/formatters.js";

function badgeClass(status) {
  if (["confirmada", "activo", "disponible", "completado"].includes(status)) {
    return "success";
  }

  if (["mantenimiento", "cancelada", "retrasado", "bloqueado"].includes(status)) {
    return "danger";
  }

  return "warning";
}

function emptyMessage(message) {
  return `<div class="empty-state">${message}</div>`;
}

function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "US";
}

export function avatarMarkup(user, className = "avatar") {
  if (user?.avatarUrl) {
    return `<img class="${className}" src="${user.avatarUrl}" alt="${user.displayName}">`;
  }

  return `
    <span class="${className} avatar-fallback" aria-hidden="true">
      <span class="avatar-icon">◉</span>
      <span class="avatar-initials">${initials(user?.displayName)}</span>
    </span>
  `;
}

export function hasPermission(currentUser, sectionId) {
  if (!currentUser) {
    return sectionId === "security";
  }

  return currentUser.permissions.includes(sectionId) || currentUser.permissions.includes("dashboard");
}

export function renderRoleOptions(select, roles, activeRole) {
  if (!select) {
    return;
  }

  select.innerHTML = roles
    .map((role) => `<option value="${role.id}" ${role.id === activeRole ? "selected" : ""}>${role.label}</option>`)
    .join("");
}

export function renderHeroStats(container, metrics) {
  const stats = [
    ["Vuelos activos", metrics.activeFlights],
    ["Ocupación", percent(metrics.occupancyRate)],
    ["Ingresos hoy", currency(metrics.todayRevenue)],
    ["Alertas", metrics.alertCount],
    ["Etiquetas emitidas", metrics.baggageTagsIssued],
    ["Extras vendidos", currency(metrics.ancillaryRevenue)]
  ];

  container.innerHTML = stats
    .map(([label, value]) => `<article class="kpi-card"><span class="muted">${label}</span><strong>${value}</strong></article>`)
    .join("");
}

export function renderMap(container, flights) {
  container.innerHTML = flights.length
    ? flights
        .map(
          (flight) => `
            <article class="route-item">
              <div class="status-line">
                <h4>${flight.code}</h4>
                <span class="badge ${badgeClass(flight.status)}">${sentenceCase(flight.status)}</span>
              </div>
              <p>${flight.origin} → ${flight.destination}</p>
              <p>Salida: ${shortDateTime(flight.departureTime)}</p>
            </article>
          `
        )
        .join("")
    : emptyMessage("No hay vuelos disponibles.");
}

export function renderAlerts(container, alerts) {
  container.innerHTML = alerts.length
    ? alerts
        .map(
          (alert) => `
            <article class="list-item">
              <div class="status-line">
                <h4>${alert.title}</h4>
                <span class="badge ${badgeClass(alert.level)}">${sentenceCase(alert.level)}</span>
              </div>
              <p>${alert.description}</p>
            </article>
          `
        )
        .join("")
    : emptyMessage("Sin alertas operativas.");
}

export function renderDashboardPanels(container, data) {
  const panels = [
    {
      title: "Clientes fidelizados",
      value: `${data.metrics.loyalCustomers}`,
      description: "Pasajeros con historial recurrente y acciones activas de retención."
    },
    {
      title: "Flota lista",
      value: `${data.fleet.filter((aircraft) => aircraft.status === "disponible").length}/${data.fleet.length}`,
      description: "Aeronaves operables frente al total de la flota registrada."
    },
    {
      title: "Check-ins completados",
      value: `${data.reservations.filter((reservation) => reservation.checkedIn).length}`,
      description: "Reservas que ya emitieron pase de abordar en la jornada."
    }
  ];

  container.innerHTML = panels
    .map((panel) => `<article class="panel-card"><span class="muted">${panel.title}</span><strong>${panel.value}</strong><p>${panel.description}</p></article>`)
    .join("");
}

export function renderFlights(container, flights, fleet, crew) {
  container.innerHTML = flights.length
    ? flights
        .map((flight) => {
          const aircraft = fleet.find((item) => item.id === flight.aircraftId);
          const member = crew.find((item) => item.id === flight.crewId);
          return `
            <article class="list-item">
              <div class="status-line">
                <h4>${flight.code} · ${flight.origin} → ${flight.destination}</h4>
                <span class="badge ${badgeClass(flight.status)}">${sentenceCase(flight.status)}</span>
              </div>
              <p>Salida: ${shortDateTime(flight.departureTime)}</p>
              <div class="item-meta">
                <span class="pill">${sentenceCase(flight.type)}</span>
                <span class="pill">${aircraft ? aircraft.tailNumber : "Sin aeronave"}</span>
                <span class="pill">${member ? member.name : "Sin tripulación"}</span>
              </div>
            </article>
          `;
        })
        .join("")
    : emptyMessage("Aún no se han programado vuelos.");
}

export function renderReservations(container, reservations, customers, flights) {
  container.innerHTML = reservations.length
    ? reservations
        .map((reservation) => {
          const customer = customers.find((item) => item.id === reservation.customerId);
          const flight = flights.find((item) => item.id === reservation.flightId);
          return `
            <article class="list-item">
              <div class="status-line">
                <h4>${customer?.name || "Cliente"} · ${flight?.code || "Vuelo"}</h4>
                <span class="badge ${badgeClass(reservation.status)}">${sentenceCase(reservation.status)}</span>
              </div>
              <p>Asiento ${reservation.seat} · ${sentenceCase(reservation.travelClass)} · ${currency(reservation.price)}</p>
              <div class="item-meta">
                ${reservation.baggageTags.length ? `<span class="pill">${reservation.baggageTags.join(", ")}</span>` : '<span class="pill">Sin equipaje extra</span>'}
                ${reservation.addOns.length ? `<span class="pill">${reservation.addOns.join(" · ")}</span>` : ""}
                ${reservation.checkedIn ? '<span class="badge success">Check-in realizado</span>' : ""}
                ${reservation.discountApplied ? '<span class="badge warning">Descuento fidelidad</span>' : ""}
                ${reservation.boardingPass ? `<span class="pill">${reservation.boardingPass}</span>` : ""}
                ${reservation.status === "confirmada" && !reservation.canCancel ? '<span class="badge warning">Cancelación no disponible</span>' : ""}
              </div>
              <div class="item-actions">
                ${reservation.canCheckIn ? `<button class="ghost-btn" data-action="checkin" data-id="${reservation.id}">Check-in</button>` : ""}
                ${reservation.canCancel ? `<button class="secondary-btn" data-action="cancel-reservation" data-id="${reservation.id}">Cancelar</button>` : ""}
              </div>
            </article>
          `;
        })
        .join("")
    : emptyMessage("No hay reservas registradas.");
}

export function renderCustomers(container, customers) {
  container.innerHTML = customers.length
    ? customers
        .map(
          (customer) => `
            <article class="list-item">
              <div class="status-line">
                <h4>${customer.name}</h4>
                <span class="badge success">${customer.tier}</span>
              </div>
              <p>${customer.email} · ${customer.phone}</p>
              <div class="item-meta">
                <span class="pill">${customer.annualFlights} vuelos/año</span>
                <span class="pill">${customer.membershipActive ? "Membresía activa" : "Sin membresía"}</span>
                <span class="pill">${customer.preferences.join(", ") || "Sin preferencias"}</span>
              </div>
              ${customer.annualFlights > 20 ? "<p>Elegible para descuento del 2% en próximas compras.</p>" : ""}
              <p>${customer.claim || "Sin reclamaciones abiertas."}</p>
            </article>
          `
        )
        .join("")
    : emptyMessage("No hay clientes creados.");
}

export function renderFleet(container, fleet) {
  container.innerHTML = fleet.length
    ? fleet
        .map(
          (aircraft) => `
            <article class="list-item">
              <div class="status-line">
                <h4>${aircraft.model} · ${aircraft.tailNumber}</h4>
                <span class="badge ${badgeClass(aircraft.status)}">${sentenceCase(aircraft.status)}</span>
              </div>
              <p>Último mantenimiento: ${aircraft.lastMaintenance}</p>
              <p>Disponibilidad: ${aircraft.status === "disponible" ? "Apta para asignación" : "Bloqueada por revisión o reparación"}</p>
              <p>${aircraft.notes}</p>
            </article>
          `
        )
        .join("")
    : emptyMessage("No hay aeronaves disponibles.");
}

export function renderCrew(container, crew) {
  container.innerHTML = crew.length
    ? crew
        .map(
          (member) => `
            <article class="list-item">
              <div class="status-line">
                <h4>${member.name}</h4>
                <span class="badge ${badgeClass(member.status)}">${sentenceCase(member.status)}</span>
              </div>
              <p>${member.role} · Licencia ${member.license}</p>
              <div class="item-meta">
                <span class="pill">${member.assignments24h} asignaciones en 24h</span>
                <span class="pill">${member.productivityScore}/100 productividad</span>
              </div>
              <p>Certificaciones: ${member.certifications.join(", ")}</p>
              <p>${member.lastNote || "Sin novedades operativas."}</p>
            </article>
          `
        )
        .join("")
    : emptyMessage("No hay registros de tripulación.");
}

export function renderSecurity(container, roles, currentRole) {
  container.innerHTML = roles
    .map(
      (role) => `
        <article class="list-item">
          <div class="status-line">
            <h4>${role.label}</h4>
            <span class="badge ${role.id === currentRole ? "success" : "warning"}">${role.id === currentRole ? "Activo" : "Disponible"}</span>
          </div>
          <p>${role.description}</p>
          <div class="item-meta">
            ${role.permissions.map((permission) => `<span class="pill">${permission}</span>`).join("")}
          </div>
        </article>
      `
    )
    .join("");
}

export function renderAuthSummary(container, currentUser) {
  if (!currentUser) {
    container.innerHTML = emptyMessage("Inicia sesión con uno de estos usuarios demo: operaciones, reservas o seguridad. Contraseña: aero123.");
    return;
  }

  container.innerHTML = `
    <article class="list-item">
      <div class="profile-inline">
        ${avatarMarkup(currentUser, "avatar avatar-lg")}
        <div>
          <h4>${currentUser.displayName}</h4>
          <p>${currentUser.roleLabel}</p>
        </div>
      </div>
      <p>Usuario autenticado: ${currentUser.username}</p>
      <div class="item-meta">
        ${currentUser.permissions.map((permission) => `<span class="pill">${permission}</span>`).join("")}
      </div>
    </article>
  `;
}

export function renderProfileSummary(container, currentUser) {
  if (!currentUser) {
    container.innerHTML = emptyMessage("No hay un usuario autenticado.");
    return;
  }

  container.innerHTML = `
    <article class="list-item profile-card">
      <div class="profile-header">
        ${avatarMarkup(currentUser, "avatar avatar-xl")}
        <div>
          <h3>${currentUser.displayName}</h3>
          <p>${currentUser.roleLabel}</p>
        </div>
      </div>
      <div class="profile-details">
        <div><span class="muted">Usuario</span><strong>${currentUser.username}</strong></div>
        <div><span class="muted">Correo</span><strong>${currentUser.email || "No definido"}</strong></div>
        <div><span class="muted">Teléfono</span><strong>${currentUser.phone || "No definido"}</strong></div>
        <div><span class="muted">Área</span><strong>${currentUser.department || "No definida"}</strong></div>
      </div>
    </article>
  `;
}

export function renderProfilePermissions(container, currentUser) {
  if (!currentUser) {
    container.innerHTML = emptyMessage("No hay permisos disponibles sin sesión.");
    return;
  }

  container.innerHTML = `
    <article class="list-item">
      <div class="status-line">
        <h4>Accesos de ${currentUser.displayName}</h4>
        <span class="badge success">${currentUser.roleLabel}</span>
      </div>
      <p>Estos módulos están habilitados para la sesión actual.</p>
      <div class="item-meta">
        ${currentUser.permissions.map((permission) => `<span class="pill">${permission}</span>`).join("")}
      </div>
    </article>
  `;
}

export function renderTransactions(container, transactions) {
  container.innerHTML = transactions.length
    ? transactions
        .map(
          (transaction) => `
            <article class="list-item">
              <div class="status-line">
                <h4>${transaction.reference}</h4>
                <span class="badge ${badgeClass(transaction.status)}">${sentenceCase(transaction.status)}</span>
              </div>
              <p>${transaction.description}</p>
              <div class="item-meta">
                <span class="pill">${currency(transaction.amount)}</span>
                <span class="pill">${sentenceCase(transaction.category || "general")}</span>
                <span class="pill">${shortDateTime(transaction.date)}</span>
              </div>
            </article>
          `
        )
        .join("")
    : emptyMessage("No hay transacciones disponibles.");
}

export function renderReportMetrics(container, metrics) {
  const items = [
    ["Ingresos acumulados", currency(metrics.totalRevenue)],
    ["Puntualidad", percent(metrics.onTimeRate)],
    ["Ocupación media", percent(metrics.occupancyRate)],
    ["Satisfacción", `${metrics.customerSatisfaction}/5`],
    ["Clientes fidelizados", `${metrics.loyalCustomers}`],
    ["Ingresos por extras", currency(metrics.ancillaryRevenue)]
  ];

  container.innerHTML = items
    .map(([label, value]) => `<article class="metric-card"><span class="muted">${label}</span><strong>${value}</strong></article>`)
    .join("");
}

export function renderReports(container, reports) {
  container.innerHTML = reports.length
    ? reports
        .map(
          (report) => `
            <article class="list-item">
              <div class="status-line">
                <h4>${report.title}</h4>
                <span class="badge success">${report.period}</span>
              </div>
              <p>${report.summary}</p>
            </article>
          `
        )
        .join("")
    : emptyMessage("Sin reportes generados.");
}
