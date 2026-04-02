import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Protected routes waladi use karanna: @UseGuards(JwtAuthGuard)
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}