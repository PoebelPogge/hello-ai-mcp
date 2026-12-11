import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private usersService: UsersService) {
    super({ usernameField: 'email', passwordField: 'password' });
  }

  async validate(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Ungültige Anmeldeinformationen');
    }

    const passwordValid = await this.usersService.validatePassword(password, user.password);
    if (!passwordValid) {
      throw new UnauthorizedException('Ungültige Anmeldeinformationen');
    }

    return { id: user.id, email: user.email, name: user.name };
  }
}
