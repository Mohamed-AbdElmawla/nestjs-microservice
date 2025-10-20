import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(@Inject('NATS_SERVICE') private natsClient: ClientProxy) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || "It's not important because the project is for proof of work",
    });
  }

  async validate(payload: any) {
    try {
      const user = await firstValueFrom(
        this.natsClient.send({ cmd: 'getUserById' }, { userId: payload.sub })
      );
      
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      return {
        userId: payload.sub,
        email: payload.email,
        username: payload.username,
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
