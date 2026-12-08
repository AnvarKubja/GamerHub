import express from "express";
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts";
import GamesController from "../controllers/GamesController.ts";
import jwtAuth from "../controllers/middleware/jwtAuth.ts";

const router = express.Router();

router.post("/", (req, res, next) => {next()}, jwtAuth, checkRequestBody, GamesController.create)
router.get("/", (req, res, next) => {next()}, GamesController.getall)
router.get("/:id", (req, res, next) => {next()}, GamesController.getById)
router.put("/id", (req, res, next) => {next()}, jwtAuth, checkRequestBody, GamesController.ModifyById)
router.delete("/id", (req, res, next) => {next()}, jwtAuth, GamesController.deleteById)
//deletebyid

export default router