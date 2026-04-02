export interface User {
  id: number;
  name: string;
  email: string;
  role: 'customer' | 'admin';
}

export interface AuthResponse {
  message: string;
  user: User;
  access_token: string;
}