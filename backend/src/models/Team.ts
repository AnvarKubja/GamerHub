import { DataTypes, Model, UUIDV4 } from "sequelize";
import type {
    InferAttributes,
    InferCreationAttributes,
    CreationOptional,
    Sequelize
} from "sequelize";

export class Team extends Model<
    InferAttributes<Team>,
    InferCreationAttributes<Team>
> {
    // Must have
    declare name: string;
    declare game_id: string;
    declare owner_id: string;

    // Can have
    declare team_id: CreationOptional<string>;

    // DB has
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
}

export default function initTeamModel(sequelize: Sequelize) {
    Team.init(
        {
            team_id: {
                type: DataTypes.UUID,
                defaultValue: UUIDV4,
                primaryKey: true
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false
            },
            game_id: {
                type: DataTypes.UUID,
                allowNull: false
            },
            owner_id: {
                type: DataTypes.UUID,
                allowNull: false
            },
            createdAt: DataTypes.DATE,
            updatedAt: DataTypes.DATE
        },
        {
            sequelize,
            modelName: "Team",
            tableName: "Team"
        }
    );

    return Team;
}