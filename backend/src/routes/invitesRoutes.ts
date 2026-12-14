import express from "express";
import InvitesController from "../controllers/InvitesController.ts";
import jwtAuth from "../controllers/middleware/jwtAuth.ts";
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts";

const router = express.Router();

router.post("/", jwtAuth, checkRequestBody, InvitesController.create);
router.get("/", jwtAuth, InvitesController.getAll);
router.get("/:id", jwtAuth, InvitesController.getById);
router.put("/:id", jwtAuth, checkRequestBody, InvitesController.modifyById);
router.delete("/:id", jwtAuth, InvitesController.deleteById);

export default router;