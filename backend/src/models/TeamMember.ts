import { DataTypes, Model } from "sequelize";
import type {
  InferAttributes,
  InferCreationAttributes,
  Sequelize,
} from "sequelize";

export class TeamMember extends Model<
  InferAttributes<TeamMember>,
  InferCreationAttributes<TeamMember>
> {
  declare team_id: string;
  declare user_id: string;
}

export default function initTeamMemberModel(sequelize: Sequelize) {
  TeamMember.init(
    {
      team_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        references: {
          model: "Team",
          key: "team_id",
        },
        onDelete: "CASCADE",
      },
      user_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        references: {
          model: "User",
          key: "id",
        },
        onDelete: "CASCADE",
      },
    },
    {
      sequelize,
      modelName: "TeamMember",
      tableName: "TeamMember",
      timestamps: false,
    },
  );

  return TeamMember;
}
