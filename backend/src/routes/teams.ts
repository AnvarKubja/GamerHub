import * as express from "express";
import TeamsController from "../controllers/TeamsController.ts";
import jwtAuth from "../controllers/middleware/jwtAuth.ts";
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts";
import TeamMembersController from "../controllers/TeamMembersController.ts";

const router = express.Router();

router.post("/", jwtAuth, checkRequestBody, TeamsController.create);
router.put("/:id", jwtAuth, checkRequestBody, TeamsController.modifyById);
router.delete("/:id", jwtAuth, TeamsController.deleteById);
router.get("/game/:gameId", jwtAuth, TeamsController.getByGameId);
router.get("/:id", jwtAuth, TeamsController.getById);

router.post("/:teamId/members", jwtAuth, async (req, res, next) => {
  try {
    const userId = res.locals.userId;

    if (typeof userId !== "string") {
      res.status(401).send({
        error: "Unauthorized.",
      });
      return;
    }

    await TeamMembersController.create(req, res, userId);
  } catch (error) {
    next(error);
  }
});
router.get("/:teamId/members", jwtAuth, TeamMembersController.getAll);
router.get("/:teamId/members/:userId", jwtAuth, TeamMembersController.getById);
router.delete(
  "/:teamId/members/:userId",
  jwtAuth,
  TeamMembersController.deleteById,
);
export default router;
