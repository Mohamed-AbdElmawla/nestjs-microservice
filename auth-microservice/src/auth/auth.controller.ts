import { Controller, Inject } from '@nestjs/common';
import { ClientProxy, Payload, MessagePattern } from '@nestjs/microservices';
import { AuthService } from './auth.service';
import { CreateUserDto } from './dtos/CreateUser.dto';
import { LoginDto } from './dtos/login.dto';

@Controller()
export class AuthController {
  constructor(
    @Inject('NATS_SERVICE') private natsClient: ClientProxy,
    private authService: AuthService,
  ) {}
  
  @MessagePattern({ cmd: 'register' })
  async register(@Payload() createUserDto: CreateUserDto) {
    console.log("auth-microservice at register controller");
    return this.authService.register(createUserDto);
  }
  
  @MessagePattern({ cmd: 'login' })
  async login(@Payload() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @MessagePattern({ cmd: 'validateToken' })
  async validateToken(@Payload() token: string) {
    return this.authService.validateToken(token);
  }

  @MessagePattern({ cmd: 'refreshToken' })
  async refreshToken(@Payload() refreshToken: string) {
    return this.authService.refreshToken(refreshToken);
  }

  @MessagePattern({ cmd: 'logout' })
  async logout(@Payload() userId: string) {
    return this.authService.logout(userId);
  }
}
