import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersMicroserviceController } from './users.controller';
import { UsersService } from './users.service';
import { User } from 'src/typeorm/entities/User';
import { Payment } from 'src/typeorm/entities/Payment';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Payment]),
    JwtModule.register({
      secret: "It's not important because the project is for proof of work",
      signOptions: { expiresIn: '24h' },
    }),
  ],
  controllers: [UsersMicroserviceController],
  providers: [UsersService],
})
export class UsersModule {}
