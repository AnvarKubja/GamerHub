import type express from "express";
import authRoutes from "./authRoutes.ts";
import usersRoutes from "./usersRoutes.ts";
import gamesRoutes from "./gamesRoutes.ts";
import invitesRoutes from "./invitesRoutes.ts";
import notificationsRoutes from "./notificationsRoutes.ts";

export default (app: express.Application): void => {
  app.use((req, res, next) => {
    next();
  });
  //autoriseerimise routid asuvad siin
  app.use(
    "/authentication",
    (req, res, next) => {
      next();
    },
    authRoutes,
  );

  //users routes
  app.use(
    "/users",
    (req, res, next) => {
      next();
    },
    usersRoutes,
  );

  //games routes
  app.use(
    "/games",
    (req, res, next) => {
      next();
    },
    gamesRoutes,
  );

  //invites routes
  app.use("/invites", invitesRoutes);
  app.use("/notifications", notificationsRoutes);
};
