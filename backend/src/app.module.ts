import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TreeController } from './tree.controller';
import { TreeService } from './tree.service';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGODB_URI ?? 'mongodb://localhost:27017/bigoldtree'),
    AuthModule,
    UsersModule,
  ],
  controllers: [TreeController],
  providers: [TreeService],
})
export class AppModule {}
