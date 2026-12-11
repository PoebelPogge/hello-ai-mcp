import { Injectable, NotFoundException, ConflictException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument } from './user.schema';

export interface CreateUserDto {
  email: string;
  password: string;
  name: string;
}

export interface UserResponse {
  id: string;
  email: string;
  name: string;
}

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(createUserDto: CreateUserDto): Promise<UserResponse> {
    const normalizedEmail = createUserDto.email.toLowerCase();
    this.logger.debug(`Prüfe ob Benutzer "${normalizedEmail}" bereits existiert...`);

    const existing = await this.userModel.findOne({ email: normalizedEmail });
    if (existing) {
      this.logger.warn(`Benutzer mit E-Mail "${normalizedEmail}" existiert bereits.`);
      throw new ConflictException('E-Mail bereits registriert');
    }

    this.logger.debug(`Hashe Passwort für "${normalizedEmail}"...`);
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = new this.userModel({
      email: normalizedEmail,
      password: hashedPassword,
      name: createUserDto.name,
    });

    this.logger.debug(`Speichere Benutzer "${normalizedEmail}" in MongoDB...`);
    const saved = await user.save();
    this.logger.log(`Benutzer "${normalizedEmail}" erfolgreich in MongoDB gespeichert (ID: ${saved.id})`);

    return {
      id: saved.id,
      email: saved.email,
      name: saved.name,
    };
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase() }).exec();
  }

  async findById(id: string): Promise<UserResponse | null> {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      return null;
    }
    return { id: user.id, email: user.email, name: user.name };
  }

  async validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
}
