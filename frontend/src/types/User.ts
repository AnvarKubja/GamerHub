export interface UserSummary {
  id: string;
  UserName: string;
  EmailAddress: string;
  IsAdmin: boolean;
}

export interface User extends UserSummary {
  language: string;
  region: string;
  playTime: string;
  comm_style: string;
  avatarUrl: string | null;
  bio: string | null;
  createdAt: string;
  modifiedAt: string;
}

export interface RegisterUser {
  UserName: string;
  EmailAddress: string;
  Password: string;
  PasswordConfirmation: string;
  language: string;
  region: string;
  playTime: string;
  comm_style: string;
}