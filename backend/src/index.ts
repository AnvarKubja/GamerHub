import "dotenv/config";
import express from "express";
import cors from "cors";
import {sync} from "./db.ts"
import appRoutes from "./routes/appRoutes.ts";
import cookieParser from "cookie-parser"

const port = process.env.PORT;
const host = "localhost";

const app = express();
const frontendURL = "localhost:5173" //process.env.FRONTEND_URL

app.use(cors({
    origin: frontendURL,
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());
appRoutes(app)

//check jwt
if (!process.env.JWT_SECRET || !frontendURL) {
    throw new Error ("Configure me, i am missing my secret and front end address.")
}
app.use((req, res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
        return next()
    }
    const origin = req.get("Origin")
    next();
})

app.listen(port, async() => {
    if (process.env.sync === "true") {
        await sync()
    }
    console.log(`api jookseb aadressil http://${host}:${port}`)
})