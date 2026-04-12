export enum Role {
  Admin = 0,
  Manager = 1
}

export interface User {
  userId: number;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: Date;
}