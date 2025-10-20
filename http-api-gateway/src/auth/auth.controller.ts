import {
  Controller,
  Inject,
  Post,
  Body,
  HttpException,
  HttpStatus,
  Get,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { CreateUserDto } from 'src/users/dtos/CreateUser.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { Public } from './decorators/public.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { firstValueFrom } from 'rxjs';

@Controller('auth')
@UseGuards(JwtAuthGuard)
export class AuthController {
  constructor(
    @Inject('NATS_SERVICE') private natsClient: ClientProxy
  ) {}

  @Post('register')
  @Public()
  async register(@Body() createUserDto: CreateUserDto) {
    console.log('auth.controller at gateway');
    try {
      const result = await firstValueFrom(
        this.natsClient.send({ cmd: 'register' }, createUserDto)
      );
      return result;
    } catch (error) {
      throw new HttpException(
        error.message || 'Registration failed',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('login')
  @Public()
  async login(@Body() loginDto: LoginDto) {
    try {
      const result = await firstValueFrom(
        this.natsClient.send({ cmd: 'login' }, loginDto)
      );
      return result;
    } catch (error) {
      throw new HttpException(
        error.message || 'Login failed',
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  @Get('profile')
  async getProfile(@CurrentUser() user: any) {
    try {
      const userProfile = await firstValueFrom(
        this.natsClient.send({ cmd: 'getUserProfile' }, { userId: user.userId })
      );
      return userProfile;
    } catch (error) {
      throw new HttpException(
        'Failed to get user profile',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('validate')
  @Public()
  async validateToken(@Body() body: { token: string }) {
    try {
      const result = await firstValueFrom(
        this.natsClient.send({ cmd: 'validateToken' }, body.token)
      );
      return result;
    } catch (error) {
      throw new HttpException(
        'Invalid token',
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  @Post('refresh')
  @Public()
  async refreshToken(@Body() body: { refreshToken: string }) {
    try {
      const result = await firstValueFrom(
        this.natsClient.send({ cmd: 'refreshToken' }, body.refreshToken)
      );
      return result;
    } catch (error) {
      throw new HttpException(
        'Invalid refresh token',
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  @Post('logout')
  async logout(@CurrentUser() user: any) {
    try {
      const result = await firstValueFrom(
        this.natsClient.send({ cmd: 'logout' }, user.userId)
      );
      return result;
    } catch (error) {
      throw new HttpException(
        'Logout failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
