import * as express from "express";
import TeamsController from "../controllers/TeamsController.ts";
import jwtAuth from "../controllers/middleware/jwtAuth.ts";
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts";

const router = express.Router();

router.post("/", jwtAuth, checkRequestBody, TeamsController.create);

export default router;
