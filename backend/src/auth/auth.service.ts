import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  // Register
  async register(registerDto: RegisterDto) {
    // User create karanna (UsersService handle karanne email duplicate check + hash)
    const user = await this.usersService.create(registerDto);

    // JWT token generate karanna
    const token = this.generateToken(user.id, user.email, user.role);

    return {
      message: 'Registration successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      access_token: token,
    };
  }

  // Login
  async login(loginDto: LoginDto) {
    // Email check
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Blocked check
    if (user.isBlocked) {
      throw new UnauthorizedException('Your account has been blocked');
    }

    // Password check
    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // JWT token generate karanna
    const token = this.generateToken(user.id, user.email, user.role);

    return {
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      access_token: token,
    };
  }

  // Get profile
  async getProfile(userId: number) {
    const user = await this.usersService.findById(userId);
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  // JWT token generate karanna (private helper)
  private generateToken(id: number, email: string, role: string): string {
    const payload = { sub: id, email, role };
    return this.jwtService.sign(payload);
  }
}