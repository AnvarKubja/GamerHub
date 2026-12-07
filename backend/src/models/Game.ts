import {DataTypes, Model, UUIDV4} from "sequelize";
import type { InferAttributes, InferCreationAttributes, CreationOptional,Sequelize } from "sequelize";
import type {Json} from "sequelize/lib/utils"

export class Game extends Model<InferAttributes<Game>, InferCreationAttributes<Game>>
{
    // must have
    declare name: string;

    // can have
    declare game_id: CreationOptional<string>;

    // db has
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
}

export default function initGameModel(sequelize: Sequelize) {
    Game.init(
        {
            game_id: {
                type: DataTypes.UUID,
                defaultValue: UUIDV4,
                primaryKey: true
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false
            },
            createdAt: DataTypes.DATE,
            updatedAt: DataTypes.DATE
        },
        {
            sequelize,
            modelName: "Game",
            tableName: "Game"
        }
    );

    return Game;
}