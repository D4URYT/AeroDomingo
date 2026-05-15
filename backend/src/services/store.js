import fs from "fs";
import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";
import { seedData } from "../data/seed.js";

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

let db = clone(seedData);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const sessionsFile = path.resolve(__dirname, "../data/sessions.json");

function loadSessions() {
  try {
    if (!fs.existsSync(sessionsFile)) {
      return new Map();
    }

    const raw = fs.readFileSync(sessionsFile, "utf8");
    const entries = JSON.parse(raw);
    return new Map(entries);
  } catch (_error) {
    return new Map();
  }
}

function persistSessions() {
  fs.writeFileSync(sessionsFile, JSON.stringify([...sessions.entries()], null, 2), "utf8");
}

const sessions = loadSessions();

function makeId(prefix, list) {
  return `${prefix}-${list.length + 1}-${Date.now().toString().slice(-4)}`;
}

function makeReference(prefix) {
  return `${prefix}-${Math.floor(10000 + Math.random() * 89999)}`;
}

function getHoursUntilDeparture(flight) {
  return (new Date(flight.departureTime).getTime() - Date.now()) / (1000 * 60 * 60);
}

function createReservationFlags(reservation, flight) {
  const isConfirmed = reservation.status === "confirmada";
  const canCheckIn = isConfirmed && !reservation.checkedIn;
  const canCancel = isConfirmed && getHoursUntilDeparture(flight) >= 24;

  return {
    ...reservation,
    canCheckIn,
    canCancel
  };
}

function createBaggageTags(reservationId, extraBaggage) {
  return Array.from({ length: Number(extraBaggage || 0) }, (_, index) => `BAG-${reservationId}-${index + 1}`);
}

function createTransaction(description, amount, category, status = "completado") {
  return {
    id: makeId("TRX", db.transactions),
    reference: makeReference("TX"),
    description,
    amount,
    status,
    date: new Date().toISOString(),
    category
  };
}

function buildFlightReports(data) {
  const realized = data.flights.filter((flight) => flight.scheduleStatus === "realizado").length;
  const canceled = data.flights.filter((flight) => flight.scheduleStatus === "cancelado").length;
  const rescheduled = data.flights.filter((flight) => flight.scheduleStatus === "replanificado").length;

  return [
    {
      id: "REP-FLT-1",
      title: "Vuelos realizados, cancelados y replanificados",
      period: "Operación",
      summary: `${realized} realizados, ${canceled} cancelados y ${rescheduled} replanificados.`
    }
  ];
}

function calculateMetrics(data) {
  const confirmedReservations = data.reservations.filter((reservation) => reservation.status === "confirmada");
  const activeFlights = data.flights.filter((flight) => ["activo", "programado"].includes(flight.status)).length;
  const occupancyRate = data.flights.length ? (confirmedReservations.length / (data.flights.length * 12)) * 100 : 0;
  const todayRevenue = data.transactions
    .filter((transaction) => transaction.status === "completado")
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const totalRevenue = data.transactions.reduce((sum, transaction) => sum + transaction.amount, 0);

  return {
    activeFlights,
    occupancyRate,
    todayRevenue,
    totalRevenue,
    alertCount: data.alerts.length,
    onTimeRate: 91,
    customerSatisfaction: 4.6,
    loyalCustomers: data.customers.filter((customer) => customer.annualFlights > 20).length,
    baggageTagsIssued: data.reservations.reduce((sum, reservation) => sum + reservation.baggageTags.length, 0),
    ancillaryRevenue: data.transactions
      .filter((transaction) => transaction.category === "servicio_complementario" || transaction.category === "equipaje")
      .reduce((sum, transaction) => sum + transaction.amount, 0)
  };
}

function sanitizeUser(user) {
  const role = db.roles.find((item) => item.id === user.roleId);
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    email: user.email || `${user.username}@aerodomingo.com`,
    phone: user.phone || "",
    department: user.department || role?.label || "Usuario",
    avatarUrl: user.avatarUrl || "",
    roleId: user.roleId,
    roleLabel: role?.label || user.roleId,
    permissions: role?.permissions || []
  };
}

function refreshUserSessions(userId) {
  for (const [token, sessionUser] of sessions.entries()) {
    if (sessionUser.id !== userId) {
      continue;
    }

    const sourceUser = db.users.find((item) => item.id === userId);
    sessions.set(token, sanitizeUser(sourceUser));
  }

  persistSessions();
}

function enrichSnapshot(snapshot, currentUser) {
  snapshot.reservations = snapshot.reservations.map((reservation) => {
    const flight = snapshot.flights.find((item) => item.id === reservation.flightId);
    return flight ? createReservationFlags(reservation, flight) : reservation;
  });
  snapshot.metrics = calculateMetrics(snapshot);
  snapshot.reports = [...snapshot.reports, ...buildFlightReports(snapshot)];
  snapshot.currentUser = currentUser || null;
  return snapshot;
}

export function getSnapshot(currentUser = null) {
  return enrichSnapshot(clone(db), currentUser);
}

export function resetStore() {
  db = clone(seedData);
  sessions.clear();
  persistSessions();
  return getSnapshot();
}

export function loginUser(payload = {}) {
  const username = payload.username?.trim().toLowerCase();
  const password = payload.password?.trim();

  if (!username || !password) {
    throw new Error("Debes indicar usuario y contraseña.");
  }

  const user = db.users.find((item) => item.username === username && item.password === password);
  if (!user) {
    throw new Error("Credenciales no válidas.");
  }

  const token = crypto.randomUUID();
  const safeUser = sanitizeUser(user);
  sessions.set(token, safeUser);
  persistSessions();

  return {
    token,
    user: safeUser,
    snapshot: getSnapshot(safeUser)
  };
}

export function getUserByToken(token) {
  if (!token) {
    return null;
  }

  return sessions.get(token) || null;
}

export function logoutUser(token) {
  if (!token) {
    return false;
  }

  const deleted = sessions.delete(token);
  persistSessions();
  return deleted;
}

export function updateCurrentUserProfile(token, payload = {}) {
  const sessionUser = getUserByToken(token);
  if (!sessionUser) {
    throw new Error("Sesión no válida.");
  }

  const user = db.users.find((item) => item.id === sessionUser.id);
  if (!user) {
    throw new Error("El usuario autenticado no existe.");
  }

  const nextDisplayName = payload.displayName?.trim();
  const nextEmail = payload.email?.trim().toLowerCase();
  const nextPhone = payload.phone?.trim();
  const nextDepartment = payload.department?.trim();
  const nextAvatarUrl = payload.avatarUrl?.trim() || "";
  const nextPassword = payload.password?.trim();

  if (nextDisplayName) {
    user.displayName = nextDisplayName;
  }

  if (nextEmail) {
    user.email = nextEmail;
  }

  if (typeof nextPhone === "string") {
    user.phone = nextPhone;
  }

  if (nextDepartment) {
    user.department = nextDepartment;
  }

  user.avatarUrl = nextAvatarUrl;

  if (nextPassword) {
    user.password = nextPassword;
  }

  refreshUserSessions(user.id);

  const safeUser = sanitizeUser(user);
  return {
    user: safeUser,
    snapshot: getSnapshot(safeUser)
  };
}

export function createFlight(payload) {
  const departureDate = new Date(payload.departureTime);
  if (Number.isNaN(departureDate.getTime())) {
    throw new Error("La fecha de salida no es válida.");
  }

  if (departureDate.getTime() <= Date.now()) {
    throw new Error("La salida del vuelo debe programarse en el futuro.");
  }

  const aircraft = db.fleet.find((item) => item.id === payload.aircraftId);
  if (!aircraft) {
    throw new Error("La aeronave seleccionada no existe.");
  }

  if (aircraft.status === "mantenimiento") {
    throw new Error("No se puede programar un vuelo con una aeronave en mantenimiento.");
  }

  const crewMember = db.crew.find((item) => item.id === payload.crewId);
  if (!crewMember) {
    throw new Error("La tripulación seleccionada no existe.");
  }

  const isInternational = payload.type === "internacional";
  if (isInternational && crewMember.internationalAssignments24h >= 1) {
    throw new Error("La tripulación ya operó un vuelo internacional en las últimas 24 horas.");
  }

  if (!isInternational && crewMember.assignments24h >= 2) {
    throw new Error("La tripulación ya alcanzó el límite de vuelos nacionales en 24 horas.");
  }

  const flight = {
    id: makeId("FLT", db.flights),
    code: payload.code.trim().toUpperCase(),
    type: payload.type,
    origin: payload.origin.trim(),
    destination: payload.destination.trim(),
    departureTime: departureDate.toISOString(),
    status: "programado",
    aircraftId: payload.aircraftId,
    crewId: payload.crewId,
    scheduleStatus: payload.scheduleStatus?.trim() || "programado"
  };

  db.flights.unshift(flight);
  crewMember.assignments24h += 1;
  if (isInternational) {
    crewMember.internationalAssignments24h += 1;
  }
  crewMember.lastNote = `Asignado a ${flight.code} hacia ${flight.destination}.`;
  return flight;
}

export function createReservation(payload) {
  const flight = db.flights.find((item) => item.id === payload.flightId);
  if (!flight) {
    throw new Error("El vuelo seleccionado no existe.");
  }

  const customer = db.customers.find((item) => item.id === payload.customerId);
  if (!customer) {
    throw new Error("El cliente seleccionado no existe.");
  }

  const seatTaken = db.reservations.some(
    (reservation) =>
      reservation.flightId === payload.flightId &&
      reservation.seat.toLowerCase() === payload.seat.trim().toLowerCase() &&
      reservation.status === "confirmada"
  );

  if (seatTaken) {
    throw new Error("Ese asiento ya está ocupado en el vuelo seleccionado.");
  }

  const discountApplied = customer.annualFlights > 20;
  const basePrice = payload.travelClass === "business" ? 750 : payload.travelClass === "premium" ? 485 : 180;
  const baggageUnits = Number(payload.extraBaggage || 0);
  const baggageCost = baggageUnits * 35;
  const serviceName = payload.specialService?.trim();
  const serviceCost = serviceName ? 25 : 0;
  const rawPrice = basePrice + baggageCost + serviceCost;
  const price = discountApplied ? Math.round(rawPrice * 0.98) : rawPrice;
  const reservationId = makeId("RSV", db.reservations);
  const baggageTags = createBaggageTags(reservationId, baggageUnits);

  const reservation = {
    id: reservationId,
    customerId: payload.customerId,
    flightId: payload.flightId,
    seat: payload.seat.trim().toUpperCase(),
    travelClass: payload.travelClass,
    extraBaggage: baggageUnits,
    specialService: serviceName || "",
    price,
    status: "confirmada",
    checkedIn: false,
    boardingPass: "",
    discountApplied,
    baggageTags,
    addOns: [
      ...(baggageUnits ? ["Equipaje extra"] : []),
      ...(serviceName ? [serviceName] : [])
    ]
  };

  db.reservations.unshift(reservation);
  db.transactions.unshift(createTransaction(`Cobro de reserva ${flight.code}`, price, "boleto"));
  if (baggageCost) {
    db.transactions.unshift(createTransaction(`Etiquetas y equipaje extra ${flight.code}`, baggageCost, "equipaje"));
  }
  if (serviceCost) {
    db.transactions.unshift(createTransaction(`Servicio complementario ${serviceName}`, serviceCost, "servicio_complementario"));
  }
  return reservation;
}

export function addReservationService(id, payload) {
  const reservation = db.reservations.find((item) => item.id === id);
  if (!reservation) {
    throw new Error("La reserva no existe.");
  }

  if (reservation.status !== "confirmada") {
    throw new Error("Solo se pueden agregar extras a reservas confirmadas.");
  }

  const extraBaggage = Number(payload.extraBaggage || 0);
  const serviceName = payload.serviceName?.trim();

  if (!extraBaggage && !serviceName) {
    throw new Error("Indica equipaje extra o un servicio complementario.");
  }

  let extraCharge = 0;
  if (extraBaggage > 0) {
    const startingIndex = reservation.baggageTags.length;
    const newTags = Array.from(
      { length: extraBaggage },
      (_, index) => `BAG-${reservation.id}-${startingIndex + index + 1}`
    );
    reservation.extraBaggage += extraBaggage;
    reservation.baggageTags.push(...newTags);
    reservation.addOns.push(`Equipaje extra x${extraBaggage}`);
    extraCharge += extraBaggage * 35;
    db.transactions.unshift(createTransaction(`Equipaje extra agregado a ${reservation.id}`, extraBaggage * 35, "equipaje"));
  }

  if (serviceName) {
    reservation.specialService = serviceName;
    reservation.addOns.push(serviceName);
    extraCharge += 25;
    db.transactions.unshift(createTransaction(`Servicio complementario ${serviceName}`, 25, "servicio_complementario"));
  }

  reservation.price += extraCharge;
  return reservation;
}

export function cancelReservation(id) {
  const reservation = db.reservations.find((item) => item.id === id);
  if (!reservation) {
    throw new Error("La reserva no existe.");
  }

  if (reservation.status !== "confirmada") {
    throw new Error("Solo se pueden cancelar reservas confirmadas.");
  }

  const flight = db.flights.find((item) => item.id === reservation.flightId);
  const hoursBefore = getHoursUntilDeparture(flight);
  if (hoursBefore < 24) {
    throw new Error("La cancelación solo está permitida hasta 24 horas antes del vuelo.");
  }

  reservation.status = "cancelada";
  const penalty = Math.round(reservation.price * 0.5);
  db.transactions.unshift(createTransaction(`Penalización por cancelación ${flight.code}`, penalty, "penalizacion"));

  return reservation;
}

export function checkInReservation(id) {
  const reservation = db.reservations.find((item) => item.id === id);
  if (!reservation) {
    throw new Error("La reserva no existe.");
  }

  if (reservation.status !== "confirmada") {
    throw new Error("No se puede hacer check-in sobre una reserva cancelada.");
  }

  if (reservation.checkedIn) {
    throw new Error("La reserva ya realizó el check-in.");
  }

  reservation.checkedIn = true;
  reservation.boardingPass = `BP-${reservation.flightId}-${reservation.seat}`;
  return reservation;
}

export function createCustomer(payload) {
  const customer = {
    id: makeId("CUS", db.customers),
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone.trim(),
    tier: payload.tier,
    membershipActive: payload.membershipActive === true || payload.membershipActive === "true",
    annualFlights: payload.tier === "Platinum" ? 32 : payload.tier === "Gold" ? 22 : 8,
    preferences: payload.preferences ? payload.preferences.split(",").map((item) => item.trim()).filter(Boolean) : [],
    claim: payload.claim?.trim() || ""
  };

  db.customers.unshift(customer);
  return customer;
}

export function createMaintenance(payload) {
  const aircraft = db.fleet.find((item) => item.id === payload.aircraftId);
  if (!aircraft) {
    throw new Error("La aeronave seleccionada no existe.");
  }

  aircraft.status = payload.status;
  aircraft.lastMaintenance = payload.date;
  aircraft.notes = payload.note.trim();

  if (payload.repairCost) {
    db.transactions.unshift(
      createTransaction(
        `Servicio técnico ${aircraft.tailNumber}`,
        Number(payload.repairCost),
        "mantenimiento",
        payload.status === "mantenimiento" ? "warning" : "completado"
      )
    );
  }

  return aircraft;
}

export function assignCrew(payload) {
  const crewMember = db.crew.find((item) => item.id === payload.crewId);
  const flight = db.flights.find((item) => item.id === payload.flightId);

  if (!crewMember || !flight) {
    throw new Error("La tripulación o el vuelo no existe.");
  }

  if (flight.type === "internacional" && crewMember.internationalAssignments24h >= 1) {
    throw new Error("La tripulación ya alcanzó el límite internacional de 24 horas.");
  }

  if (flight.type === "nacional" && crewMember.assignments24h >= 2) {
    throw new Error("La tripulación ya alcanzó el límite nacional de 24 horas.");
  }

  const previousCrewMember = db.crew.find((item) => item.id === flight.crewId);
  const isSameCrew = previousCrewMember?.id === crewMember.id;

  if (!isSameCrew) {
    if (previousCrewMember) {
      previousCrewMember.assignments24h = Math.max(0, previousCrewMember.assignments24h - 1);
      if (flight.type === "internacional") {
        previousCrewMember.internationalAssignments24h = Math.max(0, previousCrewMember.internationalAssignments24h - 1);
      }
      previousCrewMember.lastNote = `Liberado del vuelo ${flight.code}.`;
    }

    crewMember.assignments24h += 1;
    if (flight.type === "internacional") {
      crewMember.internationalAssignments24h += 1;
    }
  }

  if (payload.certification?.trim()) {
    const certification = payload.certification.trim();
    if (!crewMember.certifications.includes(certification)) {
      crewMember.certifications.push(certification);
    }
  }

  crewMember.lastNote = payload.note?.trim() || `Reasignado al vuelo ${flight.code}.`;
  flight.crewId = crewMember.id;
  return { crewMember, flight };
}
