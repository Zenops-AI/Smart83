export interface LoginRequest { email: string; password: string; }
import { User } from '../models/user';

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}
