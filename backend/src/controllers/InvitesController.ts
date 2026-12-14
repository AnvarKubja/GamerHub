import * as express from "express";
import { db } from "../db.ts";
import { v7 as uuidv7, validate as isUuid } from "uuid";

const InvitesController = {
  async create(req: express.Request, res: express.Response) {
    const senderId = res.locals.userId;
    const receiverId = req.body?.receiver_id;
    const teamId = req.body?.team_id ?? null;

    if (!receiverId) {
      return res.status(400).send({
        error: "Missing parameters",
        missing: ["receiver_id"],
      });
    }

    if (
      typeof receiverId !== "string" ||
      !isUuid(receiverId) ||
      (teamId !== null && (typeof teamId !== "string" || !isUuid(teamId))) ||
      receiverId === senderId
    ) {
      return res.status(400).send({
        error: "Invalid parameters",
      });
    }

    // kas saatja ja saaja eksisteerivad
    const sender = await db.users.findByPk(senderId);

    if (!sender) {
      return res.status(404).send({
        error: "Sender not found",
      });
    }

    const receiver = await db.users.findByPk(receiverId);

    if (!receiver) {
      return res.status(404).send({
        error: "Receiver not found",
      });
    }

    // Kontrollime meeskonda ainult siis, kui team_id anti kaasa
    if (teamId !== null) {
      const team = await db.teams.findByPk(teamId);

      if (!team) {
        return res.status(404).send({
          error: "Team not found",
        });
      }
    }

    // Loome uue kutse (status on vaikimisi "pending")
    const result = await db.invites.create({
      invite_id: uuidv7(),
      sender_id: senderId,
      receiver_id: receiverId,
      team_id: teamId,
    });

    return res.status(201).send(result);
  },
  
  async getAll(req: express.Request, res: express.Response) {
    // Kui kutseid pole, tagastab findAll tühja listi
    const invites = await db.invites.findAll();

    return res.status(200).send(invites);
  },

  async getById(req: express.Request, res: express.Response) {
    const id = req.params.id;

    //kontrollime ID korrektsust
    if (typeof id !== "string" || !isUuid(id)) {
      return res.status(400).send({
        error: "Invalid invite ID",
      });
    }

    //otsime kutse andmebaasist
    const invite = await db.invites.findByPk(id);

    if (!invite) {
      return res.status(404).send({
        error: "Invite not found",
      });
    }

    return res.status(200).send(invite);
  },
};

export default InvitesController;