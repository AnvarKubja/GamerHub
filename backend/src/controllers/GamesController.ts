import * as express from "express"
import {db} from "../db.ts"
import Utilities from "./Utilities.ts"
import {v7 as uuidv7} from "uuid"

const GamesController = {
    async create(req: express.Request, res: express.Response){
        //must be admin
        // if(!res.locals.userId){
        //     return res.status(403).send({error: "Access denied"})
        // }
        // const handler = await db.users.findByPk(res.locals.userId)
        // if (handler?.UserStatus !== "Admind") {
        //     return res.status(403).send({error: "Access denied, missing credentials"})
        // }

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
            createdAt: new Date(),
            updatedAt: new Date()
        }

        const createdGame = await db.games.create(newGame)

        return res
            .location(`${Utilities.getBaseURL(req)}/games/${createdGame.game_id}`)
            .status(201)
            .send(createdGame);
    },

    async getall(req: express.Request, res: express.Response){
        const games = await db.games.findAll();
        return res.status(200).send(
            games.map(
                ({game_id, name}) =>
                {return{game_id, name}}
            )
        )
    }
}

export default GamesController