import express from "express";
import InvitesController from "../controllers/InvitesController.ts";
import jwtAuth from "../controllers/middleware/jwtAuth.ts";
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts";

const router = express.Router();

router.post("/", jwtAuth, checkRequestBody, InvitesController.create);

export default router;