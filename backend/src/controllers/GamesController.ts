import * as express from "express"
import {db} from "../db.ts"
import Utilities from "./Utilities.ts"
import {v7 as uuidv7} from "uuid"
import { Game } from "../models/Game.ts"

const GamesController = {
    async create(req: express.Request, res: express.Response){
        //must be admin
         if(!res.locals.userId){
             return res.status(403).send({error: "Access denied"})
         }
         const handler = await db.users.findByPk(res.locals.userId)
         if (!handler?.IsAdmin) {
            return res.status(403).send({
                error: "Access denied, missing credentials"
            })
        }

        //check content
        const requiredFields = ["name"]
        const missingFields = requiredFields.filter(field => !req.body[field])

        if (missingFields.length > 0){
            return res.status(400).send({
                error: "Missing parameters, please review data",
                missing: missingFields
            })
        }

        const newGame = {
            game_id: uuidv7(),
            name: req.body.name,
            imageUrl: req.body.imageUrl || null,
            createdAt: new Date(),
            updatedAt: new Date()
        }

        const createdGame = await db.games.create(newGame)

        return res
            .location(`${Utilities.getBaseURL(req)}/games/${createdGame.game_id}`)
            .status(201)
            .send(createdGame);
    },

    async getAll(req: express.Request, res: express.Response){
        const games = await db.games.findAll();
        return res.status(200).send(
            games.map(
                ({game_id, name, imageUrl}) =>
                {return{game_id, name, imageUrl}}
            )
        )
    },

    async getById(req: express.Request, res: express.Response){
        const game = await GamesController.getGame(req, res)
        if (!game){
            return
        }
        return res.status(200).send(game)
    },
    async modifyById(req: express.Request, res:express.Response){
         if(!res.locals.userId){
             return res.status(403).send({error: "Access denied"})
         }
         const handler = await db.users.findByPk(res.locals.userId)
         if (!handler?.IsAdmin) {
            return res.status(403).send({
                error: "Access denied, missing credentials"
            })
         }

        const requiredFields = ["name"]
        const missingFields = requiredFields.filter(field => !req.body[field])

        if (missingFields.length > 0) {
            return res.status(400).send({error: "Missing parameters, please review data", missing: missingFields})
        }

        const gameToBeModified = await GamesController.getGame(req, res)
        if (!gameToBeModified){
            return
        }

        const modifiedGame = {
            name: req.body.name || gameToBeModified.name,
            imageUrl: req.body.imageUrl !== undefined
            ? req.body.imageUrl
            : gameToBeModified.imageUrl
        }

        await db.games.update(modifiedGame, {where: {game_id: req.params.id}})

        return res.location(`${Utilities.getBaseURL(req)}/games/${gameToBeModified.game_id}`)
        .status(200)
        .send(modifiedGame)
        
    },

    async getGame(req: express.Request, res: express.Response){
        let gameID: string = req.params.id as string
        const game = await db.games.findByPk(gameID)
        if (!game){
            res.status(404).send({error:`Game with this ID is not found. ${gameID}`})
            return null
        }
        return game
    },
    async deleteById(req: express.Request, res: express.Response) {
        //must be admin
        if (!res.locals.userId) {
            return res.status(403).send({error: "Access denied"})
        }
    
        const handler = await db.users.findByPk(res.locals.userId)
    
        if (!handler?.IsAdmin) {
            return res.status(403).send({
                error: "Access denied, missing credentials"
            })
        }
    
        if (!req.params.id) {
            return res.status(400).send({error: "No id provided."})
        }
    
        const gameToBeDeleted = await GamesController.getGame(req, res)
    
        if (!gameToBeDeleted) {
            return
        }
    
        await gameToBeDeleted.destroy()
    
        return res.status(204).send()
    },
}

export default GamesController