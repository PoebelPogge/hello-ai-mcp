import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Get,
  Logger,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './local-auth.guard';
import { CreateUserDto } from '../users/users.service';

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() createUserDto: CreateUserDto) {
    this.logger.log(`Registrierungsversuch für E-Mail: ${createUserDto?.email}`);
    try {
      const result = await this.authService.register(createUserDto);
      this.logger.log(`Registrierung erfolgreich für: ${result.email} (ID: ${result.id})`);
      return result;
    } catch (err: any) {
      this.logger.error(`Registrierung fehlgeschlagen für ${createUserDto?.email}: ${err?.message}`, err?.stack);
      throw err;
    }
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Request() req: any) {
    this.logger.log(`Login erfolgreich für: ${req.user?.email}`);
    const token = this.authService.generateToken(req.user);
    return {
      access_token: token,
      user: req.user,
    };
  }

  @Get('me')
  async me(@Request() req: any) {
    return req.user;
  }
}
