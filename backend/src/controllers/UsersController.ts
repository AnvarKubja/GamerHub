import * as express from "express"
import {db} from "../db.ts"
import Utilities from "./Utilities.ts"
import {v7 as uuidv7} from "uuid"
import {User} from "../models/User.ts"

const UsersController = {
    async create(req: express.Request, res: express.Response) {
        const requiredFields = [
            'UserName',
            'EmailAddress',
            'Password',
            'PasswordConfirmation',
            'language',
            'region',
            'playTime',
            'comm_style'
        ]
        const missingFields = requiredFields.filter(field => !req.body[field]);
        if (missingFields.length > 0) {
            return res.status(400)
            .send(
                {
                    error: "Missing parameters, please review data",
                    missing: missingFields
                }
            )
        }

        if (req.body.Password !== req.body.PasswordConfirmation) {
            return res.status(400)
            .send({
                error:"Passwords do not match, check yourself before you wreck yourself."
            })            
        }
        const passwordHASH = await Utilities.giveMePassword(req.body.Password)

        const result = await db.users.create({
            id: uuidv7(),
            UserName: req.body.UserName,
            EmailAddress: req.body.EmailAddress,
            PasswordHash: passwordHASH,
            language: req.body.language,
            region: req.body.region,
            playTime: req.body.playTime,
            comm_style: req.body.comm_style
        })
        return res.location(`${Utilities.getBaseURL(req)}/users/${result.id}`).sendStatus(201)
    },
    // kõikide kasutajate mõningase info meetod
    async getall(req: express.Request, res: express.Response) {
        //kas userid on puudu
        if (!res.locals.userId) {
            console.log("no id")
            return res.status(403).send({error:"Access Denied"})
        }
        //kas user on leitav
        const handler = await db.users.findByPk(res.locals.userId)
        if (!handler) {
            console.log("no handler")
            return res.status(403).send({error:"Access Denied"})
        }
        //kui on admin
        if(handler?.IsAdmin === true){
            const users = await db.users.findAll();
            return res.status(200).send(
                users.map(
                    ({id, UserName, IsAdmin, EmailAddress}) => 
                        {return {id, UserName, IsAdmin, EmailAddress}}
                )
            )
            console.log("is admin")
        }
        else //kui on tavakasutaja
        {
            console.log("is account")
            const users = [handler]
            return res.status(200).send(
                users.map(
                    ({id, UserName, IsAdmin, EmailAddress}) => 
                        {return {id, UserName, IsAdmin, EmailAddress}}
                ))
        }
        
    }


}

export default UsersController