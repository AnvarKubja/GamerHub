import * as express from "express";
import { db } from "../db.ts";
import { v7 as uuidv7, validate as isUuid } from "uuid";

const TeamsController = {
  async create(req: express.Request, res: express.Response) {
    const requiredFields = ["name", "game_id"];

    const missingFields = requiredFields.filter((field) => !req.body?.[field]);

    if (missingFields.length > 0) {
      return res.status(400).send({
        error: "Missing parameters",
        missing: missingFields,
      });
    }

    // Kontrollime sisestatud andmete korrektsust
    if (
      typeof req.body.name !== "string" ||
      req.body.name.trim().length === 0 ||
      req.body.name.trim().length > 255 ||
      typeof req.body.game_id !== "string" ||
      !isUuid(req.body.game_id)
    ) {
      return res.status(400).send({
        error: "Invalid parameters",
      });
    }

    // Kontrollime, kas mäng eksisteerib
    const game = await db.games.findByPk(req.body.game_id);

    if (!game) {
      return res.status(404).send({
        error: "Game not found",
      });
    }

    // Loome uue meeskonna
    const result = await db.teams.create({
      team_id: uuidv7(),
      name: req.body.name.trim(),
      game_id: req.body.game_id,
      owner_id: res.locals.userId,
    });

    return res.status(201).send(result);
  },
  async modifyById(req: express.Request, res: express.Response) {
    const id = req.params.id;
    const userId = res.locals.userId;
    const name = req.body?.name;

    // Kontrollime ID ja nime korrektsust
    if (
      typeof id !== "string" ||
      !isUuid(id) ||
      typeof name !== "string" ||
      name.trim().length === 0 ||
      name.trim().length > 255
    ) {
      return res.status(400).send({
        error: "Invalid parameters",
      });
    }

    // Otsime meeskonna
    const team = await db.teams.findByPk(id);

    if (!team) {
      return res.status(404).send({
        error: "Team not found",
      });
    }

    // Kontrollime, kas kasutaja on meeskonna omanik
    if (team.owner_id !== userId) {
      return res.status(403).send({
        error: "You are not the team owner",
      });
    }

    // Muudame meeskonna nime
    team.name = name.trim();

    // Salvestame muudatuse andmebaasi
    await team.save();

    return res.status(200).send(team);
  },
  async deleteById(req: express.Request, res: express.Response) {
    const id = req.params.id;
    const userId = res.locals.userId;

    // Kontrollime ID korrektsust
    if (typeof id !== "string" || !isUuid(id)) {
      return res.status(400).send({
        error: "Invalid team ID",
      });
    }

    // Otsime meeskonna
    const team = await db.teams.findByPk(id);

    if (!team) {
      return res.status(404).send({
        error: "Team not found",
      });
    }

    // Kontrollime, kas kasutaja on meeskonna omanik
    if (team.owner_id !== userId) {
      return res.status(403).send({
        error: "You are not the team owner",
      });
    }

    // Kustutame meeskonna andmebaasist
    await team.destroy();

    return res.status(204).send();
  },
  async getByGameId(req: express.Request, res: express.Response) {
    const gameId = req.params.gameId;

    // Kontrollime ID korrektsust
    if (typeof gameId !== "string" || !isUuid(gameId)) {
      return res.status(400).send({
        error: "Invalid game ID",
      });
    }

    // Kontrollime, kas mäng eksisteerib
    const game = await db.games.findByPk(gameId);

    if (!game) {
      return res.status(404).send({
        error: "Game not found",
      });
    }

    // Leiame kõik selle mänguga seotud meeskonnad
    const teams = await db.teams.findAll({
      where: {
        game_id: gameId,
      },
    });

    return res.status(200).send(teams);
  },
  async getById(req: express.Request, res: express.Response) {
    const id = req.params.id;

    // Kontrollime ID korrektsust
    if (typeof id !== "string" || !isUuid(id)) {
      return res.status(400).send({
        error: "Invalid team ID",
      });
    }

    // Otsime meeskonna andmebaasist
    const team = await db.teams.findByPk(id);

    if (!team) {
      return res.status(404).send({
        error: "Team not found",
      });
    }

    return res.status(200).send(team);
  },
};

export default TeamsController;
