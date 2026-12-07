import * as express from "express"
import { db } from "../db.ts"
import Utilities from "./Utilities.ts"
import { v7 as uuidv7 } from "uuid"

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

        const missingFields = requiredFields.filter(
            field => !req.body[field]
        )

        if (missingFields.length > 0) {
            return res.status(400).send({
                error: "Missing parameters, please review data",
                missing: missingFields
            })
        }

        if (req.body.Password !== req.body.PasswordConfirmation) {
            return res.status(400).send({
                error: "Passwords do not match, check yourself before you wreck yourself."
            })
        }

        const passwordHASH = await Utilities.giveMePassword(
            req.body.Password
        )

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

        return res
            .location(`${Utilities.getBaseURL(req)}/users/${result.id}`)
            .sendStatus(201)
    },

    // Kõikide kasutajate mõningase info meetod
    async getall(req: express.Request, res: express.Response) {

        // Kas kasutaja ID on puudu
        if (!res.locals.userId) {
            return res.status(403).send({
                error: "Access Denied"
            })
        }

        // Kas päringu tegija on leitav
        const handler = await db.users.findByPk(res.locals.userId)

        if (!handler) {
            return res.status(403).send({
                error: "Access Denied"
            })
        }

        // Kui on admin
        if (handler.IsAdmin === true) {
            const users = await db.users.findAll()

            return res.status(200).send(
                users.map(({ id, UserName, IsAdmin, EmailAddress }) => {
                    return { id, UserName, IsAdmin, EmailAddress }
                })
            )
        }

        // Kui on tavakasutaja
        const users = [handler]

        return res.status(200).send(
            users.map(({ id, UserName, IsAdmin, EmailAddress }) => {
                return { id, UserName, IsAdmin, EmailAddress }
            })
        )
    },

    // Kasutaja leidmine ID järgi
    async getById(req: express.Request, res: express.Response) {

        if (!res.locals.userId) {
            return res.status(403).send({
                error: "Access Denied"
            })
        }

        // Päringu tegija
        const handler = await db.users.findByPk(res.locals.userId)

        if (!handler) {
            return res.status(403).send({
                error: "Access Denied"
            })
        }

        // Tavakasutaja saab vaadata ainult enda andmeid
        if (handler.IsAdmin !== true &&
            handler.id !== req.params.id) {
            return res.status(403).send({
                error: "Access Denied"
            })
        }

        // Kasutaja leidmine
        const user = await UsersController.getUser(req, res)

        if (!user) {
            return
        }

        // Tagastame kasutaja andmed ilma parooli räsita
        return res.status(200).send({
            id: user.id,
            UserName: user.UserName,
            EmailAddress: user.EmailAddress,
            IsAdmin: user.IsAdmin,
            avatarUrl: user.avatarUrl,
            bio: user.bio,
            language: user.language,
            region: user.region,
            playTime: user.playTime,
            comm_style: user.comm_style,
            createdAt: user.createdAt,
            modifiedAt: user.modifiedAt
        })
    },

    // Kasutaja otsimine andmebaasist
    async getUser(req: express.Request, res: express.Response) {

        const userId = req.params.id as string

        const user = await db.users.findByPk(userId)

        if (!user) {
            res.status(404).send({
                error: `User with this id does not exist: ${userId}`
            })

            return null
        }

        return user
    }
}

export default UsersController