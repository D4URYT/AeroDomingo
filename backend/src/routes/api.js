import { Router } from "express";
import {
  addReservationService,
  assignCrew,
  cancelReservation,
  checkInReservation,
  createCustomer,
  createFlight,
  createMaintenance,
  createReservation,
  getUserByToken,
  getSnapshot,
  loginUser,
  logoutUser,
  updateCurrentUserProfile,
  resetStore
} from "../services/store.js";

const router = Router();

function resolveCurrentUser(req) {
  return getUserByToken(req.headers["x-auth-token"]);
}

router.post("/auth/login", (req, res, next) => {
  try {
    res.json(loginUser(req.body));
  } catch (error) {
    next(error);
  }
});

router.get("/auth/me", (req, res) => {
  res.json({
    user: resolveCurrentUser(req)
  });
});

router.post("/auth/logout", (req, res) => {
  logoutUser(req.headers["x-auth-token"]);
  res.json({
    ok: true
  });
});

router.post("/auth/profile", (req, res, next) => {
  try {
    res.json(updateCurrentUserProfile(req.headers["x-auth-token"], req.body));
  } catch (error) {
    next(error);
  }
});

router.get("/bootstrap", (req, res) => {
  res.json(getSnapshot(resolveCurrentUser(req)));
});

router.post("/reset", (_req, res) => {
  res.json(resetStore());
});

router.post("/flights", (req, res, next) => {
  try {
    res.status(201).json(createFlight(req.body));
  } catch (error) {
    next(error);
  }
});

router.post("/reservations", (req, res, next) => {
  try {
    res.status(201).json(createReservation(req.body));
  } catch (error) {
    next(error);
  }
});

router.post("/reservations/:id/services", (req, res, next) => {
  try {
    res.json(addReservationService(req.params.id, req.body));
  } catch (error) {
    next(error);
  }
});

router.post("/reservations/:id/cancel", (req, res, next) => {
  try {
    res.json(cancelReservation(req.params.id));
  } catch (error) {
    next(error);
  }
});

router.post("/reservations/:id/check-in", (req, res, next) => {
  try {
    res.json(checkInReservation(req.params.id));
  } catch (error) {
    next(error);
  }
});

router.post("/customers", (req, res, next) => {
  try {
    res.status(201).json(createCustomer(req.body));
  } catch (error) {
    next(error);
  }
});

router.post("/fleet/maintenance", (req, res, next) => {
  try {
    res.status(201).json(createMaintenance(req.body));
  } catch (error) {
    next(error);
  }
});

router.post("/crew/assignments", (req, res, next) => {
  try {
    res.status(201).json(assignCrew(req.body));
  } catch (error) {
    next(error);
  }
});

export default router;
