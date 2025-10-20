import { Controller, Inject, Post, Body, UseGuards } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { CreatePaymentDto } from './dto/CreatePayment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { firstValueFrom } from 'rxjs';

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(
    @Inject('NATS_SERVICE') private natsClient: ClientProxy
  ) {}

  @Post()
  async createPayment(
    @Body() createPaymentDto: CreatePaymentDto,
    @CurrentUser() user: any
  ) {
    try {
      const paymentData = {
        ...createPaymentDto,
        userId: user.userId,
      };

      this.natsClient.emit('createPayment', paymentData);
      
      return {
        message: 'Payment creation initiated',
        userId: user.userId,
      };
    } catch (error) {
      throw error;
    }
  }
}