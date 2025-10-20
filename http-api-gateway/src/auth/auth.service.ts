import { Injectable, Inject, UnauthorizedException } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @Inject('NATS_SERVICE') private natsClient: ClientProxy,
    private jwtService: JwtService,
  ) {}

  async validateToken(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      return payload;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  async getUserProfile(userId: string) {
    try {
      const user = await firstValueFrom(
        this.natsClient.send({ cmd: 'getUserProfile' }, { userId })
      );
      return user;
    } catch (error) {
      throw new UnauthorizedException('User not found');
    }
  }
}
