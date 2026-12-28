import * as express from "express";
import { db } from "../db.ts";
import { validate as isUUID } from "uuid";
import { UniqueConstraintError } from "sequelize";

const TeamMembersController = {

    async create(
        req: express.Request,
        res: express.Response,
        authenticatedUserId: string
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
                error: "Missing or invalid parameters."
            });
        }

        const authenticatedUser = await db.users.findByPk(
            authenticatedUserId
        );

        if (!authenticatedUser) {
            return res.status(401).send({
                error: "Unauthorized."
            });
        }

        const team = await db.teams.findByPk(team_id);

        if (!team) {
            return res.status(404).send({
                error: "Team not found."
            });
        }

        if (
            team.owner_id !== authenticatedUserId &&
            !authenticatedUser.IsAdmin
        ) {
            return res.status(403).send({
                error: "You do not have permission to add team members."
            });
        }

        const user = await db.users.findByPk(user_id);

        if (!user) {
            return res.status(404).send({
                error: "User not found."
            });
        }

        const existingMember = await db.teamMembers.findOne({
            where: {
                team_id,
                user_id
            }
        });

        if (existingMember) {
            return res.status(409).send({
                error: "User is already a team member."
            });
        }

        try {
            const result = await db.teamMembers.create({
                team_id,
                user_id
            });

            return res.status(201).send(result);
        } catch (error) {
            if (error instanceof UniqueConstraintError) {
                return res.status(409).send({
                    error: "User is already a team member."
                });
            }

            throw error;
        }
    }
};

export default TeamMembersController;