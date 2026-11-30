import {DataTypes, Model} from "sequelize";
import type { InferAttributes, InferCreationAttributes, CreationOptional, Sequelize } from "sequelize";

export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
    // Must have (kohustuslikud loomisel)
    declare UserName: string;
    declare PasswordHash: string;
    declare EmailAddress: string;
    declare language: string;
    declare region: string;
    declare playTime: string;
    declare comm_style: string;

    // Can have (valikulised või vaikimisi väärtusega)
    declare id: CreationOptional<string>;
    declare IsAdmin: CreationOptional<boolean>;
    declare avatarUrl: CreationOptional<string | null>;
    declare bio: CreationOptional<string | null>;

    // Need olid init() seest puudu, seepärast läks kood punaseks:
    // declare SignUpDate: CreationOptional<string>;
    // declare UserStatus: CreationOptional<string>;
    // declare UserCollectionId: CreationOptional<string | null>;
    // declare ReviewListID: CreationOptional<string | null>;
    // declare UsersCredentialsIDs: CreationOptional<string | null>;

    // Süsteemi väljad, tekivad automaatselt
    declare createdAt: CreationOptional<Date>;
    declare modifiedAt: CreationOptional<Date>;
}

export default function initUserModel(sequelize: Sequelize) {
    User.init(
        {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4, //UUIDV4 genereerib uue id
            primaryKey: true
        },
        IsAdmin: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false // Uus kasutaja ei ole vaikimisi administraator
          },

        UserName: {
            type: DataTypes.STRING,
            allowNull: false
        },
        PasswordHash: {
            type: DataTypes.STRING,
            allowNull: false
        },
        EmailAddress: {
            type: DataTypes.STRING,
            allowNull: false
        },
        avatarUrl: {
            type: DataTypes.STRING,
            allowNull: true
        },
        bio: {
            type: DataTypes.STRING,
            allowNull: true
        },
        language: {
            type: DataTypes.STRING,
            allowNull: false
        },
        region: {
            type: DataTypes.STRING,
            allowNull: false
        },
        playTime: {
            type: DataTypes.STRING,
            allowNull: false
        },
        comm_style: {
            type: DataTypes.STRING,
            allowNull: false
        },
        createdAt: DataTypes.DATE,
        modifiedAt: DataTypes.DATE,

    },
    {
        sequelize,
        tableName: "User",
    })

    return User
}