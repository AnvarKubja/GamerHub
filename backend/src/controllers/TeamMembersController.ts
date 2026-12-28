import * as express from "express";
import { db } from "../db.ts";
import { validate as isUUID } from "uuid";
import { UniqueConstraintError } from "sequelize";

const TeamMembersController = {
  async create(
    req: express.Request,
    res: express.Response,
    authenticatedUserId: string,
  ) {
    const team_id = req.params.teamId;
    const user_id = req.body?.user_id;

    if (
      typeof team_id !== "string" ||
      typeof user_id !== "string" ||
      !isUUID(team_id) ||
      !isUUID(user_id)
    ) {
      return res.status(400).send({
        error: "Missing or invalid parameters.",
      });
    }

    const authenticatedUser = await db.users.findByPk(authenticatedUserId);

    if (!authenticatedUser) {
      return res.status(401).send({
        error: "Unauthorized.",
      });
    }

    const team = await db.teams.findByPk(team_id);

    if (!team) {
      return res.status(404).send({
        error: "Team not found.",
      });
    }

    if (team.owner_id !== authenticatedUserId && !authenticatedUser.IsAdmin) {
      return res.status(403).send({
        error: "You do not have permission to add team members.",
      });
    }

    const user = await db.users.findByPk(user_id);

    if (!user) {
      return res.status(404).send({
        error: "User not found.",
      });
    }

    const existingMember = await db.teamMembers.findOne({
      where: {
        team_id,
        user_id,
      },
    });

    if (existingMember) {
      return res.status(409).send({
        error: "User is already a team member.",
      });
    }

    try {
      const result = await db.teamMembers.create({
        team_id,
        user_id,
      });

      return res.status(201).send(result);
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        return res.status(409).send({
          error: "User is already a team member.",
        });
      }

      throw error;
    }
  },

  async getAll(req: express.Request, res: express.Response) {
    const team_id = req.params.teamId;

    if (!res.locals.userId) {
      return res.status(401).send({
        error: "Unauthorized.",
      });
    }

    if (typeof team_id !== "string" || !isUUID(team_id)) {
      return res.status(400).send({
        error: "Invalid team ID.",
      });
    }

    const team = await db.teams.findByPk(team_id);

    if (!team) {
      return res.status(404).send({
        error: "Team not found.",
      });
    }

    const teamMembers = await db.teamMembers.findAll({
      where: {
        team_id,
      },
    });

    return res.status(200).send(teamMembers);
  },

  async getById(req: express.Request, res: express.Response) {
    const team_id = req.params.teamId;
    const user_id = req.params.userId;

    if (!res.locals.userId) {
      return res.status(401).send({
        error: "Unauthorized.",
      });
    }

    if (
      typeof team_id !== "string" ||
      typeof user_id !== "string" ||
      !isUUID(team_id) ||
      !isUUID(user_id)
    ) {
      return res.status(400).send({
        error: "Missing or invalid parameters.",
      });
    }

    const teamMember = await db.teamMembers.findOne({
      where: {
        team_id,
        user_id,
      },
    });

    if (!teamMember) {
      return res.status(404).send({
        error: "Team member not found.",
      });
    }

    return res.status(200).send(teamMember);
  },

  async deleteById(req: express.Request, res: express.Response) {
    const team_id = req.params.teamId;
    const user_id = req.params.userId;
    const authenticatedUserId = res.locals.userId;

    if (
      typeof team_id !== "string" ||
      typeof user_id !== "string" ||
      !isUUID(team_id) ||
      !isUUID(user_id)
    ) {
      return res.status(400).send({
        error: "Missing or invalid parameters.",
      });
    }

    const authenticatedUser = await db.users.findByPk(authenticatedUserId);

    if (!authenticatedUser) {
      return res.status(401).send({
        error: "Unauthorized.",
      });
    }

    const team = await db.teams.findByPk(team_id);

    if (!team) {
      return res.status(404).send({
        error: "Team not found.",
      });
    }

    if (team.owner_id !== authenticatedUserId && !authenticatedUser.IsAdmin) {
      return res.status(403).send({
        error: "You do not have permission to remove team members.",
      });
    }

    const deletedCount = await db.teamMembers.destroy({
      where: {
        team_id,
        user_id,
      },
    });

    if (deletedCount === 0) {
      return res.status(404).send({
        error: "Team member not found.",
      });
    }

    return res.status(204).send();
  },
};

export default TeamMembersController;
