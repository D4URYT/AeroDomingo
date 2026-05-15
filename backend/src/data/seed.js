export const seedData = {
  users: [
    {
      id: "USR-1",
      username: "operaciones",
      password: "aero123",
      roleId: "director_operaciones",
      displayName: "Carla Méndez"
    },
    {
      id: "USR-2",
      username: "reservas",
      password: "aero123",
      roleId: "supervisor_reservas",
      displayName: "Diego Pichardo"
    },
    {
      id: "USR-3",
      username: "seguridad",
      password: "aero123",
      roleId: "auditor_seguridad",
      displayName: "Laura Castillo"
    }
  ],
  roles: [
    {
      id: "director_operaciones",
      label: "Director de operaciones",
      description: "Supervisa vuelos, flota, tripulación y coordinación operacional.",
      permissions: ["dashboard", "vuelos", "flota", "tripulación", "reportes"]
    },
    {
      id: "supervisor_reservas",
      label: "Supervisor de reservas",
      description: "Gestiona ventas, cancelaciones, clientes y servicios especiales.",
      permissions: ["dashboard", "reservas", "clientes", "finanzas", "reportes"]
    },
    {
      id: "auditor_seguridad",
      label: "Auditor de seguridad",
      description: "Valida cumplimiento, accesos, transacciones y trazabilidad.",
      permissions: ["dashboard", "seguridad", "cumplimiento", "auditoría", "reportes"]
    }
  ],
  flights: [
    {
      id: "FLT-100",
      code: "ADO201",
      type: "internacional",
      origin: "Santo Domingo",
      destination: "Miami",
      departureTime: "2026-05-20T13:30:00.000Z",
      status: "activo",
      aircraftId: "AIR-1",
      crewId: "CRW-1",
      scheduleStatus: "realizado"
    },
    {
      id: "FLT-101",
      code: "ADO118",
      type: "nacional",
      origin: "Santo Domingo",
      destination: "Punta Cana",
      departureTime: "2026-05-22T16:00:00.000Z",
      status: "programado",
      aircraftId: "AIR-2",
      crewId: "CRW-2",
      scheduleStatus: "replanificado"
    },
    {
      id: "FLT-102",
      code: "ADO455",
      type: "internacional",
      origin: "Santo Domingo",
      destination: "San Juan",
      departureTime: "2026-05-24T09:45:00.000Z",
      status: "cancelado",
      aircraftId: "AIR-1",
      crewId: "CRW-3",
      scheduleStatus: "cancelado"
    }
  ],
  reservations: [
    {
      id: "RSV-1",
      customerId: "CUS-1",
      flightId: "FLT-100",
      seat: "12A",
      travelClass: "premium",
      extraBaggage: 1,
      specialService: "Comida baja en sodio",
      price: 485,
      status: "confirmada",
      checkedIn: false,
      boardingPass: "",
      discountApplied: true,
      baggageTags: ["BAG-RSV-1-1"],
      addOns: ["Equipaje extra", "Comida especial"]
    },
    {
      id: "RSV-2",
      customerId: "CUS-2",
      flightId: "FLT-101",
      seat: "8C",
      travelClass: "economica",
      extraBaggage: 0,
      specialService: "",
      price: 180,
      status: "confirmada",
      checkedIn: true,
      boardingPass: "BP-ADO118-8C",
      discountApplied: false,
      baggageTags: [],
      addOns: []
    }
  ],
  customers: [
    {
      id: "CUS-1",
      name: "Ana Mármol",
      email: "ana.marmol@example.com",
      phone: "+1 809-555-0142",
      tier: "Gold",
      membershipActive: true,
      annualFlights: 24,
      preferences: ["Ventana", "Prioridad de embarque"],
      claim: "Solicitó mejora del proceso de equipaje."
    },
    {
      id: "CUS-2",
      name: "Ricardo Peña",
      email: "ricardo.pena@example.com",
      phone: "+1 829-555-0145",
      tier: "Silver",
      membershipActive: false,
      annualFlights: 8,
      preferences: ["Pasillo"],
      claim: ""
    }
  ],
  fleet: [
    {
      id: "AIR-1",
      model: "Airbus A320neo",
      tailNumber: "HI-1010",
      status: "disponible",
      lastMaintenance: "2026-05-02",
      notes: "Aeronave habilitada para rutas internacionales."
    },
    {
      id: "AIR-2",
      model: "ATR 72-600",
      tailNumber: "HI-2112",
      status: "disponible",
      lastMaintenance: "2026-05-05",
      notes: "Lista para rotación nacional."
    },
    {
      id: "AIR-3",
      model: "Boeing 737-800",
      tailNumber: "HI-3098",
      status: "mantenimiento",
      lastMaintenance: "2026-05-08",
      notes: "En revisión de tren de aterrizaje."
    }
  ],
  crew: [
    {
      id: "CRW-1",
      name: "Cap. Elena Vargas",
      role: "Piloto",
      license: "ATPL-4431",
      certifications: ["A320neo", "ETOPS"],
      status: "activo",
      assignments24h: 1,
      internationalAssignments24h: 1,
      productivityScore: 94,
      lastNote: "Asignada a Miami con tripulación completa."
    },
    {
      id: "CRW-2",
      name: "Luis Acosta",
      role: "Piloto",
      license: "CPL-2208",
      certifications: ["ATR 72-600"],
      status: "activo",
      assignments24h: 1,
      internationalAssignments24h: 0,
      productivityScore: 88,
      lastNote: "Cobertura nacional en horario regular."
    },
    {
      id: "CRW-3",
      name: "María Agramonte",
      role: "Sobrecargo",
      license: "CAB-9982",
      certifications: ["Cabina internacional", "Primeros auxilios"],
      status: "activo",
      assignments24h: 0,
      internationalAssignments24h: 0,
      productivityScore: 91,
      lastNote: ""
    }
  ],
  alerts: [
    {
      id: "ALT-1",
      title: "Tren de aterrizaje en revisión",
      description: "La aeronave HI-3098 continúa en mantenimiento preventivo.",
      level: "warning"
    },
    {
      id: "ALT-2",
      title: "Pico de tráfico en reservas",
      description: "Se recomienda habilitar soporte extra para ventas internacionales.",
      level: "success"
    }
  ],
  transactions: [
    {
      id: "TRX-1",
      reference: "TX-93811",
      description: "Cobro de reserva premium ADO201",
      amount: 485,
      status: "completado",
      date: "2026-05-08T12:10:00.000Z",
      category: "boleto"
    },
    {
      id: "TRX-2",
      reference: "TX-93812",
      description: "Pago de mantenimiento HI-3098",
      amount: 3200,
      status: "warning",
      date: "2026-05-08T14:00:00.000Z",
      category: "mantenimiento"
    }
  ],
  reports: [
    {
      id: "REP-1",
      title: "Resumen de ocupación",
      period: "Hoy",
      summary: "La ocupación promedio se mantiene por encima del objetivo operativo del 80%."
    },
    {
      id: "REP-2",
      title: "Incidencias de mantenimiento",
      period: "Semana",
      summary: "Solo una aeronave presenta indisponibilidad y no afecta la programación actual."
    },
    {
      id: "REP-3",
      title: "Vuelos cancelados y replanificados",
      period: "Mes",
      summary: "Se registró 1 vuelo cancelado y 1 vuelo replanificado con notificación temprana a pasajeros."
    }
  ],
  ancillaryServices: [
    {
      id: "SRV-1",
      name: "Equipaje extra",
      price: 35
    },
    {
      id: "SRV-2",
      name: "Ascenso de clase",
      price: 120
    },
    {
      id: "SRV-3",
      name: "Sala VIP",
      price: 55
    }
  ]
};
