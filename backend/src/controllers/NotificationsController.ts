import * as express from "express";
import { db } from "../db.ts";
import { validate as isUUID } from "uuid";

const NotificationsController = {

    async create(req: express.Request, res: express.Response) {
        const { user_id, type } = req.body ?? {};
        const authenticatedUserId = res.locals.userId;

        if (
            typeof user_id !== "string" ||
            !isUUID(user_id) ||
            typeof type !== "string" ||
            type.trim() === "" ||
            type.length > 255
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

        const user = await db.users.findByPk(user_id);

        if (!user) {
            return res.status(404).send({
                error: "User not found."
            });
        }

        if (
            authenticatedUserId !== user_id &&
            !authenticatedUser.IsAdmin
        ) {
            return res.status(403).send({
                error: "You do not have permission to create this notification."
            });
        }

        const result = await db.notifications.create({
            user_id,
            type: type.trim()
        });

        return res.status(201).send(result);
    }
};

export default NotificationsController;