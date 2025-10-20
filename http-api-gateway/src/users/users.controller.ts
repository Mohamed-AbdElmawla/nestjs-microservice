import { Controller, Inject, Get, UseGuards, Param } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { firstValueFrom } from 'rxjs';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(
    @Inject('NATS_SERVICE') private natsClient: ClientProxy
  ) {}

  @Get('profile')
  async getUserProfile(@CurrentUser() user: any) {
    try {
      const userProfile = await firstValueFrom(
        this.natsClient.send({ cmd: 'getUserProfile' }, { userId: user.userId })
      );
      return userProfile;
    } catch (error) {
      throw error;
    }
  }

  @Get(':id')
  async getUserById(@CurrentUser() user: any, @Param('id') id: string) {
    try {
      if (user.userId !== id) {
        throw new Error('Unauthorized to access this user profile');
      }
      
      const userProfile = await firstValueFrom(
        this.natsClient.send({ cmd: 'getUserById' }, { userId: id })
      );
      return userProfile;
    } catch (error) {
      throw error;
    }
  }
}