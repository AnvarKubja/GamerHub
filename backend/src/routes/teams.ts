import * as express from "express";
import TeamsController from "../controllers/TeamsController.ts";
import jwtAuth from "../controllers/middleware/jwtAuth.ts";
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts";

const router = express.Router();

router.post("/", jwtAuth, checkRequestBody, TeamsController.create);
router.put("/:id", jwtAuth, checkRequestBody, TeamsController.modifyById);
router.delete("/:id", jwtAuth, TeamsController.deleteById);
router.get("/game/:gameId", jwtAuth, TeamsController.getByGameId);
router.get("/:id", jwtAuth, TeamsController.getById);
export default router;
