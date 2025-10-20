import { Module } from '@nestjs/common';
import { NatsClientModule } from 'src/nats-client/nats-client.module';
import { UsersController } from './users.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [NatsClientModule, AuthModule],
  controllers: [UsersController],
  providers: [],
})
export class UsersModule {}