export interface User {
  id: string;
  UserName: string;
  EmailAddress: string;
  language: string;
  region: string;
  playTime: string;
  comm_style: string;
  IsAdmin: boolean;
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

export interface LoginUser {
  EmailAddress: string;
  Password: string;
}
