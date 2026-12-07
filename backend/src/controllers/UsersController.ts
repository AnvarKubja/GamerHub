import * as express from "express"
import { db } from "../db.ts"
import Utilities from "./Utilities.ts"
import { v7 as uuidv7 } from "uuid"

const UsersController = {

    // Kasutaja loomine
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
            field => !req.body?.[field]
        )

        if (missingFields.length > 0) {
            return res.status(400).send({
                error: "Missing parameters, please review data",
                missing: missingFields
            })
        }

        if (req.body.Password !== req.body.PasswordConfirmation) {
            return res.status(400).send({
                error: "Passwords do not match."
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

    // Kõikide kasutajate kuvamine
    async getall(req: express.Request, res: express.Response) {

        if (!res.locals.userId) {
            return res.status(403).send({
                error: "Access Denied"
            })
        }

        const handler = await db.users.findByPk(res.locals.userId)

        if (!handler) {
            return res.status(403).send({
                error: "Access Denied"
            })
        }

        // Admin näeb kõiki kasutajaid
        if (handler.IsAdmin === true) {
            const users = await db.users.findAll()

            return res.status(200).send(
                users.map(({ id, UserName, IsAdmin, EmailAddress }) => {
                    return { id, UserName, IsAdmin, EmailAddress }
                })
            )
        }

        // Tavakasutaja näeb ainult enda andmeid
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

        const user = await UsersController.getUser(req, res)

        if (!user) {
            return
        }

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

    // Kasutaja andmete muutmine
    async modifyById(req: express.Request, res: express.Response) {

        if (!req.params.id) {
            return res.status(400).send({
                error: "No id provided."
            })
        }

        // Kasutaja saab muuta ainult enda kontot
        if (!res.locals.userId ||
            req.params.id !== res.locals.userId) {
            return res.status(403).send({
                error: "Access Denied"
            })
        }

        if (!req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body) ||
            Object.keys(req.body).length === 0) {
            return res.status(400).send({
                error: "No data supplied, user data left unchanged."
            })
        }

        const userToBeModified =
            await UsersController.getUser(req, res)

        if (!userToBeModified) {
            return
        }

        // Kui uut väärtust ei saadeta, jääb vana alles
        const modifiedUser = {
            UserName: req.body.UserName || userToBeModified.UserName,
            PasswordHash: userToBeModified.PasswordHash,
            EmailAddress: req.body.EmailAddress || userToBeModified.EmailAddress,
            language: req.body.language || userToBeModified.language,
            region: req.body.region || userToBeModified.region,
            playTime: req.body.playTime || userToBeModified.playTime,
            comm_style: req.body.comm_style || userToBeModified.comm_style,
            avatarUrl: req.body.avatarUrl !== undefined
                ? req.body.avatarUrl
                : userToBeModified.avatarUrl,
            bio: req.body.bio !== undefined
                ? req.body.bio
                : userToBeModified.bio,
            modifiedAt: new Date()
        }

        // Kui kasutaja soovib parooli muuta
        if (req.body.Password !== undefined ||
            req.body.PasswordConfirmation !== undefined) {

            if (typeof req.body.Password !== "string" ||
                !req.body.Password ||
                req.body.Password !== req.body.PasswordConfirmation) {
                return res.status(400).send({
                    error: "Passwords do not match or are invalid."
                })
            }

            const newHASH = await Utilities.giveMePassword(
                req.body.Password
            )

            modifiedUser.PasswordHash = newHASH
        }

        // Salvestame muudatused andmebaasi
        await userToBeModified.update(modifiedUser)

        // Tagastame andmed ilma parooli räsita
        return res.status(200).send({
            id: userToBeModified.id,
            UserName: userToBeModified.UserName,
            EmailAddress: userToBeModified.EmailAddress,
            IsAdmin: userToBeModified.IsAdmin,
            avatarUrl: userToBeModified.avatarUrl,
            bio: userToBeModified.bio,
            language: userToBeModified.language,
            region: userToBeModified.region,
            playTime: userToBeModified.playTime,
            comm_style: userToBeModified.comm_style,
            createdAt: userToBeModified.createdAt,
            modifiedAt: userToBeModified.modifiedAt
        })
    },

    // Kasutaja kustutamine
    async deleteById(req: express.Request, res: express.Response) {

        if (!res.locals.userId) {
            return res.status(403).send({
                error: "Access Denied"
            })
        }

        const handler = await db.users.findByPk(res.locals.userId)

        // Ainult administraator saab kasutajaid kustutada
        if (handler?.IsAdmin !== true) {
            return res.status(403).send({
                error: "Access Denied, Credentials insufficient"
            })
        }

        const userToBeDeleted =
            await UsersController.getUser(req, res)

        if (!userToBeDeleted) {
            return
        }

        // Administraatorit ei saa kustutada
        if (userToBeDeleted.IsAdmin === true) {
            return res.status(403).send({
                error: "Cannot delete an admin"
            })
        }

        await userToBeDeleted.destroy()

        return res.sendStatus(204)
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