import { Sequelize, DataTypes } from "sequelize";
import TeamModel from "./models/Team.ts";
//modelpaths
import UserModel, { User } from "./models/User.ts";
import GameModel from "./models/Game.ts";

const sequelize = new Sequelize(
  process.env.DB_NAME!,
  process.env.DB_USERNAME!,
  process.env.DB_PASSWORD!,
  {
    host: process.env.DB_HOSTNAME!,
    dialect: "mariadb",
    logging: console.log,
  },
);

//andmebaasiühendus
const connect = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    console.log("Connection established");
  } catch (error) {
    console.log("db connection error", error);
  }
};

//mudeli registratsioon
const _User = UserModel(sequelize);
const _Game = GameModel(sequelize);
const _Team = TeamModel(sequelize);

//andmebaasi instants ja seostused

_Team.belongsTo(_Game, {
  foreignKey: "game_id",
  onDelete: "RESTRICT",
});

_Team.belongsTo(_User, {
  foreignKey: "owner_id",
  onDelete: "RESTRICT",
});

const db = {
  Sequelize,
  sequelize,
  // {modelobj}
  users: _User,
  games: _Game,
  teams: _Team,
};

const sync = async (): Promise<void> => {
  await sequelize.sync({ alter: true });
  console.log("Synchronization complete");
};

export { db, sync, connect };
