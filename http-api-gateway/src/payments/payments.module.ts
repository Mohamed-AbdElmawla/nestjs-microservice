import { Module } from '@nestjs/common';
import { NatsClientModule } from 'src/nats-client/nats-client.module';
import { PaymentsController } from './payments.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [NatsClientModule, AuthModule],
  controllers: [PaymentsController],
  providers: [],
})
export class PaymentsModule {}
