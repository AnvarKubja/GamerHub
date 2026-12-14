import express from "express";
import InvitesController from "../controllers/InvitesController.ts";
import jwtAuth from "../controllers/middleware/jwtAuth.ts";
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts";

const router = express.Router();

router.post("/", jwtAuth, checkRequestBody, InvitesController.create);
router.get("/", jwtAuth, InvitesController.getAll);
router.get("/:id", jwtAuth, InvitesController.getById);

export default router;