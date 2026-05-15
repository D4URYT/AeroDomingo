-- Base de datos de referencia para Aerodomingo / PCE-aerolinea
-- Esquema relacional y datos demo alineados con el proyecto actual.

CREATE TABLE IF NOT EXISTS roles (
  id VARCHAR(50) PRIMARY KEY,
  label VARCHAR(120) NOT NULL,
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id VARCHAR(50) NOT NULL,
  permission_name VARCHAR(80) NOT NULL,
  PRIMARY KEY (role_id, permission_name),
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(50) PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  password VARCHAR(120) NOT NULL,
  role_id VARCHAR(50) NOT NULL,
  display_name VARCHAR(120) NOT NULL,
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

CREATE TABLE IF NOT EXISTS ancillary_services (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  price DECIMAL(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS customers (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  phone VARCHAR(40) NOT NULL,
  tier VARCHAR(30) NOT NULL,
  membership_active BOOLEAN NOT NULL DEFAULT FALSE,
  annual_flights INT NOT NULL DEFAULT 0,
  claim TEXT
);

CREATE TABLE IF NOT EXISTS customer_preferences (
  customer_id VARCHAR(50) NOT NULL,
  preference_value VARCHAR(120) NOT NULL,
  PRIMARY KEY (customer_id, preference_value),
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE IF NOT EXISTS fleet (
  id VARCHAR(50) PRIMARY KEY,
  model VARCHAR(120) NOT NULL,
  tail_number VARCHAR(40) NOT NULL UNIQUE,
  status VARCHAR(30) NOT NULL,
  last_maintenance DATE NOT NULL,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS crew (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  role_name VARCHAR(80) NOT NULL,
  license_code VARCHAR(80) NOT NULL,
  status VARCHAR(30) NOT NULL,
  assignments_24h INT NOT NULL DEFAULT 0,
  international_assignments_24h INT NOT NULL DEFAULT 0,
  productivity_score INT NOT NULL DEFAULT 0,
  last_note TEXT
);

CREATE TABLE IF NOT EXISTS crew_certifications (
  crew_id VARCHAR(50) NOT NULL,
  certification_name VARCHAR(120) NOT NULL,
  PRIMARY KEY (crew_id, certification_name),
  FOREIGN KEY (crew_id) REFERENCES crew(id)
);

CREATE TABLE IF NOT EXISTS flights (
  id VARCHAR(50) PRIMARY KEY,
  code VARCHAR(30) NOT NULL UNIQUE,
  flight_type VARCHAR(30) NOT NULL,
  origin_city VARCHAR(120) NOT NULL,
  destination_city VARCHAR(120) NOT NULL,
  departure_time TIMESTAMP NOT NULL,
  status VARCHAR(30) NOT NULL,
  aircraft_id VARCHAR(50) NOT NULL,
  crew_id VARCHAR(50) NOT NULL,
  schedule_status VARCHAR(30) NOT NULL,
  FOREIGN KEY (aircraft_id) REFERENCES fleet(id),
  FOREIGN KEY (crew_id) REFERENCES crew(id)
);

CREATE TABLE IF NOT EXISTS reservations (
  id VARCHAR(50) PRIMARY KEY,
  customer_id VARCHAR(50) NOT NULL,
  flight_id VARCHAR(50) NOT NULL,
  seat VARCHAR(20) NOT NULL,
  travel_class VARCHAR(30) NOT NULL,
  extra_baggage INT NOT NULL DEFAULT 0,
  special_service VARCHAR(120),
  price DECIMAL(10,2) NOT NULL,
  status VARCHAR(30) NOT NULL,
  checked_in BOOLEAN NOT NULL DEFAULT FALSE,
  boarding_pass VARCHAR(120),
  discount_applied BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (flight_id) REFERENCES flights(id)
);

CREATE TABLE IF NOT EXISTS reservation_baggage_tags (
  id VARCHAR(80) PRIMARY KEY,
  reservation_id VARCHAR(50) NOT NULL,
  FOREIGN KEY (reservation_id) REFERENCES reservations(id)
);

CREATE TABLE IF NOT EXISTS reservation_add_ons (
  id VARCHAR(80) PRIMARY KEY,
  reservation_id VARCHAR(50) NOT NULL,
  description VARCHAR(120) NOT NULL,
  FOREIGN KEY (reservation_id) REFERENCES reservations(id)
);

CREATE TABLE IF NOT EXISTS alerts (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  level_name VARCHAR(30) NOT NULL
);

CREATE TABLE IF NOT EXISTS transactions (
  id VARCHAR(50) PRIMARY KEY,
  reference_code VARCHAR(60) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(30) NOT NULL,
  transaction_date TIMESTAMP NOT NULL,
  category VARCHAR(60) NOT NULL
);

CREATE TABLE IF NOT EXISTS reports (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  period_label VARCHAR(60) NOT NULL,
  summary TEXT NOT NULL
);

INSERT INTO roles (id, label, description) VALUES
('director_operaciones', 'Director de operaciones', 'Supervisa vuelos, flota, tripulacion y coordinacion operacional.'),
('supervisor_reservas', 'Supervisor de reservas', 'Gestiona ventas, cancelaciones, clientes y servicios especiales.'),
('auditor_seguridad', 'Auditor de seguridad', 'Valida cumplimiento, accesos, transacciones y trazabilidad.');

INSERT INTO role_permissions (role_id, permission_name) VALUES
('director_operaciones', 'dashboard'),
('director_operaciones', 'vuelos'),
('director_operaciones', 'flota'),
('director_operaciones', 'tripulacion'),
('director_operaciones', 'reportes'),
('supervisor_reservas', 'dashboard'),
('supervisor_reservas', 'reservas'),
('supervisor_reservas', 'clientes'),
('supervisor_reservas', 'finanzas'),
('supervisor_reservas', 'reportes'),
('auditor_seguridad', 'dashboard'),
('auditor_seguridad', 'seguridad'),
('auditor_seguridad', 'cumplimiento'),
('auditor_seguridad', 'auditoria'),
('auditor_seguridad', 'reportes');

INSERT INTO users (id, username, password, role_id, display_name) VALUES
('USR-1', 'operaciones', 'aero123', 'director_operaciones', 'Carla Mendez'),
('USR-2', 'reservas', 'aero123', 'supervisor_reservas', 'Diego Pichardo'),
('USR-3', 'seguridad', 'aero123', 'auditor_seguridad', 'Laura Castillo');

INSERT INTO ancillary_services (id, name, price) VALUES
('SRV-1', 'Equipaje extra', 35.00),
('SRV-2', 'Ascenso de clase', 120.00),
('SRV-3', 'Sala VIP', 55.00);

INSERT INTO customers (id, name, email, phone, tier, membership_active, annual_flights, claim) VALUES
('CUS-1', 'Ana Marmol', 'ana.marmol@example.com', '+1 809-555-0142', 'Gold', TRUE, 24, 'Solicito mejora del proceso de equipaje.'),
('CUS-2', 'Ricardo Pena', 'ricardo.pena@example.com', '+1 829-555-0145', 'Silver', FALSE, 8, '');

INSERT INTO customer_preferences (customer_id, preference_value) VALUES
('CUS-1', 'Ventana'),
('CUS-1', 'Prioridad de embarque'),
('CUS-2', 'Pasillo');

INSERT INTO fleet (id, model, tail_number, status, last_maintenance, notes) VALUES
('AIR-1', 'Airbus A320neo', 'HI-1010', 'disponible', '2026-05-02', 'Aeronave habilitada para rutas internacionales.'),
('AIR-2', 'ATR 72-600', 'HI-2112', 'disponible', '2026-05-05', 'Lista para rotacion nacional.'),
('AIR-3', 'Boeing 737-800', 'HI-3098', 'mantenimiento', '2026-05-08', 'En revision de tren de aterrizaje.');

INSERT INTO crew (id, name, role_name, license_code, status, assignments_24h, international_assignments_24h, productivity_score, last_note) VALUES
('CRW-1', 'Cap. Elena Vargas', 'Piloto', 'ATPL-4431', 'activo', 1, 1, 94, 'Asignada a Miami con tripulacion completa.'),
('CRW-2', 'Luis Acosta', 'Piloto', 'CPL-2208', 'activo', 1, 0, 88, 'Cobertura nacional en horario regular.'),
('CRW-3', 'Maria Agramonte', 'Sobrecargo', 'CAB-9982', 'activo', 0, 0, 91, '');

INSERT INTO crew_certifications (crew_id, certification_name) VALUES
('CRW-1', 'A320neo'),
('CRW-1', 'ETOPS'),
('CRW-2', 'ATR 72-600'),
('CRW-3', 'Cabina internacional'),
('CRW-3', 'Primeros auxilios');

INSERT INTO flights (id, code, flight_type, origin_city, destination_city, departure_time, status, aircraft_id, crew_id, schedule_status) VALUES
('FLT-100', 'ADO201', 'internacional', 'Santo Domingo', 'Miami', '2026-05-20 13:30:00', 'activo', 'AIR-1', 'CRW-1', 'realizado'),
('FLT-101', 'ADO118', 'nacional', 'Santo Domingo', 'Punta Cana', '2026-05-22 16:00:00', 'programado', 'AIR-2', 'CRW-2', 'replanificado'),
('FLT-102', 'ADO455', 'internacional', 'Santo Domingo', 'San Juan', '2026-05-24 09:45:00', 'cancelado', 'AIR-1', 'CRW-3', 'cancelado');

INSERT INTO reservations (id, customer_id, flight_id, seat, travel_class, extra_baggage, special_service, price, status, checked_in, boarding_pass, discount_applied) VALUES
('RSV-1', 'CUS-1', 'FLT-100', '12A', 'premium', 1, 'Comida baja en sodio', 485.00, 'confirmada', FALSE, '', TRUE),
('RSV-2', 'CUS-2', 'FLT-101', '8C', 'economica', 0, '', 180.00, 'confirmada', TRUE, 'BP-ADO118-8C', FALSE);

INSERT INTO reservation_baggage_tags (id, reservation_id) VALUES
('BAG-RSV-1-1', 'RSV-1');

INSERT INTO reservation_add_ons (id, reservation_id, description) VALUES
('ADD-1', 'RSV-1', 'Equipaje extra'),
('ADD-2', 'RSV-1', 'Comida especial');

INSERT INTO alerts (id, title, description, level_name) VALUES
('ALT-1', 'Tren de aterrizaje en revision', 'La aeronave HI-3098 continua en mantenimiento preventivo.', 'warning'),
('ALT-2', 'Pico de trafico en reservas', 'Se recomienda habilitar soporte extra para ventas internacionales.', 'success');

INSERT INTO transactions (id, reference_code, description, amount, status, transaction_date, category) VALUES
('TRX-1', 'TX-93811', 'Cobro de reserva premium ADO201', 485.00, 'completado', '2026-05-08 12:10:00', 'boleto'),
('TRX-2', 'TX-93812', 'Pago de mantenimiento HI-3098', 3200.00, 'warning', '2026-05-08 14:00:00', 'mantenimiento');

INSERT INTO reports (id, title, period_label, summary) VALUES
('REP-1', 'Resumen de ocupacion', 'Hoy', 'La ocupacion promedio se mantiene por encima del objetivo operativo del 80%.'),
('REP-2', 'Incidencias de mantenimiento', 'Semana', 'Solo una aeronave presenta indisponibilidad y no afecta la programacion actual.'),
('REP-3', 'Vuelos cancelados y replanificados', 'Mes', 'Se registro 1 vuelo cancelado y 1 vuelo replanificado con notificacion temprana a pasajeros.');
