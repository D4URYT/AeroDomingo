const buttonRow = `
  <div class="form-actions">
    <button type="submit" class="primary-btn">Guardar</button>
    <button type="reset" class="ghost-btn">Limpiar</button>
  </div>
`;

function createButtonRow(submitLabel = "Guardar", resetLabel = "Limpiar") {
  return `
    <div class="form-actions">
      <button type="submit" class="primary-btn">${submitLabel}</button>
      <button type="reset" class="ghost-btn">${resetLabel}</button>
    </div>
  `;
}

export function buildFlightForm(container, data) {
  container.innerHTML = `
    <div class="form-grid">
      <div class="field">
        <label for="flight-code">Código</label>
        <input id="flight-code" name="code" placeholder="ADO301" required>
      </div>
      <div class="field">
        <label for="flight-type">Tipo</label>
        <select id="flight-type" name="type" required>
          <option value="nacional">Nacional</option>
          <option value="internacional">Internacional</option>
        </select>
      </div>
    </div>
    <div class="form-grid">
      <div class="field">
        <label for="flight-origin">Origen</label>
        <input id="flight-origin" name="origin" placeholder="Santo Domingo" required>
      </div>
      <div class="field">
        <label for="flight-destination">Destino</label>
        <input id="flight-destination" name="destination" placeholder="Miami" required>
      </div>
    </div>
    <div class="form-grid">
      <div class="field">
        <label for="flight-departure">Salida</label>
        <input id="flight-departure" type="datetime-local" name="departureTime" required>
      </div>
      <div class="field">
        <label for="flight-aircraft">Aeronave</label>
        <select id="flight-aircraft" name="aircraftId" required>
          ${data.fleet.map((aircraft) => `<option value="${aircraft.id}">${aircraft.model} · ${aircraft.tailNumber}</option>`).join("")}
        </select>
      </div>
    </div>
    <div class="field">
      <label for="flight-crew">Tripulación</label>
      <select id="flight-crew" name="crewId" required>
        ${data.crew.map((member) => `<option value="${member.id}">${member.name} · ${member.role}</option>`).join("")}
      </select>
    </div>
    ${buttonRow}
  `;
}

export function buildReservationForm(container, data) {
  container.innerHTML = `
    <div class="form-grid">
      <div class="field">
        <label for="reservation-customer">Cliente</label>
        <select id="reservation-customer" name="customerId" required>
          ${data.customers.map((customer) => `<option value="${customer.id}">${customer.name}</option>`).join("")}
        </select>
      </div>
      <div class="field">
        <label for="reservation-flight">Vuelo</label>
        <select id="reservation-flight" name="flightId" required>
          ${data.flights.map((flight) => `<option value="${flight.id}">${flight.code} · ${flight.origin} → ${flight.destination}</option>`).join("")}
        </select>
      </div>
    </div>
    <div class="form-grid">
      <div class="field">
        <label for="reservation-seat">Asiento</label>
        <input id="reservation-seat" name="seat" placeholder="12A" required>
      </div>
      <div class="field">
        <label for="reservation-class">Clase</label>
        <select id="reservation-class" name="travelClass" required>
          <option value="economica">Económica</option>
          <option value="premium">Premium</option>
          <option value="business">Business</option>
        </select>
      </div>
    </div>
    <div class="form-grid">
      <div class="field">
        <label for="reservation-baggage">Equipaje extra</label>
        <input id="reservation-baggage" name="extraBaggage" type="number" min="0" value="0" required>
      </div>
      <div class="field">
        <label for="reservation-service">Servicio especial</label>
        <input id="reservation-service" name="specialService" placeholder="Asistencia o comida">
      </div>
    </div>
    ${buttonRow}
  `;
}

export function buildReservationServiceForm(container, data) {
  container.innerHTML = `
    <div class="form-grid">
      <div class="field">
        <label for="reservation-service-target">Reserva</label>
        <select id="reservation-service-target" name="reservationId" required>
          ${data.reservations
            .filter((reservation) => reservation.status === "confirmada")
            .map((reservation) => `<option value="${reservation.id}">${reservation.id} · ${reservation.seat}</option>`)
            .join("")}
        </select>
      </div>
      <div class="field">
        <label for="reservation-add-baggage">Equipaje adicional</label>
        <input id="reservation-add-baggage" name="extraBaggage" type="number" min="0" value="0" required>
      </div>
    </div>
    <div class="field">
      <label for="reservation-add-service">Servicio complementario</label>
      <select id="reservation-add-service" name="serviceName">
        <option value="">Ninguno</option>
        ${data.ancillaryServices.map((service) => `<option value="${service.name}">${service.name} · US$${service.price}</option>`).join("")}
      </select>
    </div>
    ${buttonRow}
  `;
}

export function buildCustomerForm(container) {
  container.innerHTML = `
    <div class="form-grid">
      <div class="field">
        <label for="customer-name">Nombre</label>
        <input id="customer-name" name="name" required>
      </div>
      <div class="field">
        <label for="customer-tier">Nivel</label>
        <select id="customer-tier" name="tier" required>
          <option value="Silver">Silver</option>
          <option value="Gold">Gold</option>
          <option value="Platinum">Platinum</option>
        </select>
      </div>
    </div>
    <div class="field">
      <label for="customer-membership">Membresía activa</label>
      <select id="customer-membership" name="membershipActive" required>
        <option value="true">Sí</option>
        <option value="false">No</option>
      </select>
    </div>
    <div class="form-grid">
      <div class="field">
        <label for="customer-email">Correo</label>
        <input id="customer-email" name="email" type="email" required>
      </div>
      <div class="field">
        <label for="customer-phone">Teléfono</label>
        <input id="customer-phone" name="phone" required>
      </div>
    </div>
    <div class="field">
      <label for="customer-preferences">Preferencias</label>
      <input id="customer-preferences" name="preferences" placeholder="Ventana, vegetariano, equipaje prioritario">
    </div>
    <div class="field">
      <label for="customer-claim">Reclamación abierta</label>
      <textarea id="customer-claim" name="claim" placeholder="Describe la incidencia si existe"></textarea>
    </div>
    ${buttonRow}
  `;
}

export function buildFleetForm(container, data) {
  container.innerHTML = `
    <div class="field">
      <label for="fleet-aircraft">Aeronave</label>
      <select id="fleet-aircraft" name="aircraftId" required>
        ${data.fleet.map((aircraft) => `<option value="${aircraft.id}">${aircraft.model} · ${aircraft.tailNumber}</option>`).join("")}
      </select>
    </div>
    <div class="form-grid">
      <div class="field">
        <label for="fleet-status">Estado</label>
        <select id="fleet-status" name="status" required>
          <option value="disponible">Disponible</option>
          <option value="mantenimiento">Mantenimiento</option>
        </select>
      </div>
      <div class="field">
        <label for="fleet-date">Fecha</label>
        <input id="fleet-date" type="date" name="date" required>
      </div>
    </div>
    <div class="field">
      <label for="fleet-note">Detalle</label>
      <textarea id="fleet-note" name="note" placeholder="Inspección, cambio de piezas, validación de cabina" required></textarea>
    </div>
    <div class="field">
      <label for="fleet-cost">Costo de reparación o revisión</label>
      <input id="fleet-cost" name="repairCost" type="number" min="0" step="1" value="0">
    </div>
    ${buttonRow}
  `;
}

export function buildCrewForm(container, data) {
  container.innerHTML = `
    <div class="form-grid">
      <div class="field">
        <label for="crew-member">Tripulación</label>
        <select id="crew-member" name="crewId" required>
          ${data.crew.map((member) => `<option value="${member.id}">${member.name}</option>`).join("")}
        </select>
      </div>
      <div class="field">
        <label for="crew-flight">Vuelo</label>
        <select id="crew-flight" name="flightId" required>
          ${data.flights.map((flight) => `<option value="${flight.id}">${flight.code} · ${flight.destination}</option>`).join("")}
        </select>
      </div>
    </div>
    <div class="field">
      <label for="crew-certification">Certificación o licencia agregada</label>
      <input id="crew-certification" name="certification" placeholder="A320neo, Primeros auxilios, ETOPS">
    </div>
    <div class="field">
      <label for="crew-note">Observación</label>
      <textarea id="crew-note" name="note" placeholder="Cambio de guardia, habilitación especial, observación operativa"></textarea>
    </div>
    ${buttonRow}
  `;
}

export function buildAuthForm(container, options = {}) {
  const prefix = options.prefix || "auth";

  container.innerHTML = `
    <div class="form-grid">
      <div class="field">
        <label for="${prefix}-username">Usuario</label>
        <input id="${prefix}-username" name="username" placeholder="operaciones" required>
      </div>
      <div class="field">
        <label for="${prefix}-password">Contraseña</label>
        <input id="${prefix}-password" name="password" type="password" placeholder="aero123" required>
      </div>
    </div>
    ${createButtonRow("Entrar", "Limpiar")}
  `;
}

export function buildProfileForm(container, currentUser) {
  container.innerHTML = `
    <div class="form-grid">
      <div class="field">
        <label for="profile-display-name">Nombre</label>
        <input id="profile-display-name" name="displayName" value="${currentUser?.displayName || ""}" required>
      </div>
      <div class="field">
        <label for="profile-email">Correo</label>
        <input id="profile-email" name="email" type="email" value="${currentUser?.email || ""}" required>
      </div>
    </div>
    <div class="form-grid">
      <div class="field">
        <label for="profile-phone">Teléfono</label>
        <input id="profile-phone" name="phone" value="${currentUser?.phone || ""}">
      </div>
      <div class="field">
        <label for="profile-department">Área</label>
        <input id="profile-department" name="department" value="${currentUser?.department || ""}">
      </div>
    </div>
    <div class="field">
      <label for="profile-avatar">URL de imagen</label>
      <input id="profile-avatar" name="avatarUrl" value="${currentUser?.avatarUrl || ""}" placeholder="https://...">
    </div>
    <div class="field">
      <label for="profile-password">Nueva contraseña</label>
      <input id="profile-password" name="password" type="password" placeholder="Deja vacío para mantener la actual">
    </div>
    ${createButtonRow("Guardar cambios", "Restablecer")}
  `;
}
