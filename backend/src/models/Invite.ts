import { DataTypes, Model, UUIDV4 } from "sequelize";
import type {
    InferAttributes,
    InferCreationAttributes,
    CreationOptional,
    Sequelize
} from "sequelize";

export class Invite extends Model<
    InferAttributes<Invite>,
    InferCreationAttributes<Invite>
> {
    // Must have
    declare sender_id: string;
    declare receiver_id: string;

    // Can have
    declare invite_id: CreationOptional<string>;
    declare team_id: CreationOptional<string | null>;
    declare status: CreationOptional<string>;

    // DB has
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
}

export default function initInviteModel(sequelize: Sequelize) {
    Invite.init(
        {
            invite_id: {
                type: DataTypes.UUID,
                defaultValue: UUIDV4,
                primaryKey: true
            },
            sender_id: {
                type: DataTypes.UUID,
                allowNull: false
            },
            receiver_id: {
                type: DataTypes.UUID,
                allowNull: false
            },
            team_id: {
                type: DataTypes.UUID,
                allowNull: true
            },
            status: {
                type: DataTypes.STRING,
                allowNull: false,
                defaultValue: "pending"
            },
            createdAt: DataTypes.DATE,
            updatedAt: DataTypes.DATE
        },
        {
            sequelize,
            modelName: "Invite",
            tableName: "Invite"
        }
    );

    return Invite;
}