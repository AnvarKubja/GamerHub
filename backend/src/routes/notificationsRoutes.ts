import * as express from "express";
import NotificationsController from "../controllers/NotificationsController.ts";
import jwtAuth from "../controllers/middleware/jwtAuth.ts";

const router = express.Router();

router.post("/", jwtAuth, NotificationsController.create);

export default router;
