import {
  Inject,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { CreateUserDto } from './dtos/CreateUser.dto';
import { firstValueFrom } from 'rxjs';
import { LoginDto } from './dtos/login.dto';
import { JwtService } from '@nestjs/jwt';
import * as crypto from 'crypto';

export class AuthService {
  constructor(
    @Inject('NATS_SERVICE') private natsClient: ClientProxy,
    private jwtService: JwtService,
  ) {}

  async register(createUserDto: CreateUserDto) {
    console.log('auth-microservice at register service');
    console.log(createUserDto.email);
    const user = await firstValueFrom(
      this.natsClient.send({ cmd: 'getUserByEmail' }, createUserDto.email),
    );
    console.log(user);
    if (user) {
      throw new ConflictException('User with this email already exists');
    }
    console.log('send create user');
    const newUser = await firstValueFrom(
      this.natsClient.send({ cmd: 'createUser' }, createUserDto),
    );

    const payload = {
      sub: newUser.id,
      email: newUser.email,
      username: newUser.username,
    };
    const accessToken = this.jwtService.sign(payload);

    return {
      user: newUser,
      accessToken,
    };
  }

  async login(loginDto: LoginDto) {
    const isValid = await firstValueFrom(
      this.natsClient.send({ cmd: 'validateUser' }, loginDto),
    );

    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const user = await firstValueFrom(
      this.natsClient.send({ cmd: 'getUserByEmail' }, loginDto.email),
    );

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      username: user.username,
    };
    const accessToken = this.jwtService.sign(payload);

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        displayName: user.displayName,
      },
      accessToken,
    };
  }

  async refreshToken(refreshToken: string) {
    const user = await firstValueFrom(
      this.natsClient.send({ cmd: 'getUserByRefreshToken' }, refreshToken),
    );

    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      username: user.username,
    };
    const newAccessToken = this.jwtService.sign(payload);
    const newRefreshToken = this.generateRefreshToken();

    await firstValueFrom(
      this.natsClient.send(
        { cmd: 'setRefreshToken' },
        {
          userId: user.id,
          refreshToken: newRefreshToken,
        },
      ),
    );

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(userId: string) {
    await firstValueFrom(
      this.natsClient.send({ cmd: 'removeRefreshToken' }, { userId }),
    );
    return { message: 'Logged out successfully' };
  }

  validateToken(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      return payload;
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }

  private generateRefreshToken(): string {
    return crypto.randomBytes(64).toString('hex');
  }
}
