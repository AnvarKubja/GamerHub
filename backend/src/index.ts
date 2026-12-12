import "dotenv/config";
import express from "express";
import cors from "cors";
import { sync } from "./db.ts";
import appRoutes from "./routes/appRoutes.ts";
import cookieParser from "cookie-parser";
import teamsRouter from "./routes/teams.ts";

const port = process.env.PORT;
const host = "localhost";

const app = express();
const frontendURL = "http://localhost:5173";

app.use(
  cors({
    origin: frontendURL,
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

app.use("/teams", teamsRouter);
appRoutes(app);

//check jwt
if (!process.env.JWT_SECRET || !frontendURL) {
  throw new Error(
    "Configure me, i am missing my secret and front end address.",
  );
}
app.use((req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }
  const origin = req.get("Origin");
  next();
});

app.listen(port, async () => {
  if (process.env.sync === "true") {
    await sync();
  }
  console.log(`api jookseb aadressil http://${host}:${port}`);
});
