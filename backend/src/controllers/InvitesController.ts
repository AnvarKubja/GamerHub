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

  async modifyById(req: express.Request, res: express.Response) {
    const id = req.params.id;
    const status = req.body?.status;
    const allowedStatuses = ["pending", "accepted", "declined"];

    //kontrollime ID ja staatuse korrektsust
    if (
      typeof id !== "string" ||
      !isUuid(id) ||
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).send({
        error: "Invalid parameters",
      });
    }

    //otsime kutse
    const invite = await db.invites.findByPk(id);

    if (!invite) {
      return res.status(404).send({
        error: "Invite not found",
      });
    }

    //ainult kutse saaja saab staatust muuta
    if (invite.receiver_id !== res.locals.userId) {
      return res.status(403).send({
        error: "You are not the invite receiver",
      });
    }

    //salvestame muudatuse andmebaasi
    invite.status = status;
    await invite.save();

    return res.status(200).send(invite);
  },

  async deleteById(req: express.Request, res: express.Response) {
    const id = req.params.id;
    const userId = res.locals.userId;

    //kontrollime ID korrektsust
    if (typeof id !== "string" || !isUuid(id)) {
      return res.status(400).send({
        error: "Invalid invite ID",
      });
    }

    //otsime kutse
    const invite = await db.invites.findByPk(id);

    if (!invite) {
      return res.status(404).send({
        error: "Invite not found",
      });
    }

    //kustutada saab ainult saatja või saaja
    if (invite.sender_id !== userId && invite.receiver_id !== userId) {
      return res.status(403).send({
        error: "You cannot delete this invite",
      });
    }

    //kustutame kutse andmebaasist
    await invite.destroy();

    return res.status(200).send({
      message: "Invite deleted",
    });
  },
};

export default InvitesController;