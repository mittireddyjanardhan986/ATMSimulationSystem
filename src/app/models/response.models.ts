import { User } from './user.model';

export interface LoginResponse {
  token: string;
  user: User;
  role: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}