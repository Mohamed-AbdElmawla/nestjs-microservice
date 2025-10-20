import { Controller } from '@nestjs/common';
import { EventPattern, MessagePattern, Payload } from '@nestjs/microservices';
import { CreateUserDto } from './dtos/CreateUser.dto';
import { UsersService } from './users.service';
import { LoginDto } from './dtos/login.dto';

@Controller()
export class UsersMicroserviceController {
  constructor(private usersService: UsersService) {}
  
  @MessagePattern({ cmd: 'createUser' })
  createUser(@Payload() data: CreateUserDto) {
    console.log("user-microservice at create user in the controller");
    return this.usersService.createUser(data);
  }

  @MessagePattern({ cmd: 'getUserById' })
  getUserById(@Payload() data) {
    const { userId } = data;
    return this.usersService.getUserById(userId);
  }
  
  @MessagePattern({ cmd: 'getUserByEmail' })
  getUserByEmail(@Payload() data: string) {
    console.log("user-microservice at get user by email in the controller");
    return this.usersService.getUserByEmail(data);
  }
  
  @MessagePattern({ cmd: 'validateUser' })
  validateUser(@Payload() data: LoginDto) {
    return this.usersService.validUser(data);
  }

  @MessagePattern({ cmd: 'getUserProfile' })
  getUserProfile(@Payload() data) {
    const { userId } = data;
    return this.usersService.getUserProfile(userId);
  }

  @MessagePattern({ cmd: 'setRefreshToken' })
  setRefreshToken(@Payload() data) {
    const { userId, refreshToken } = data;
    return this.usersService.setRefreshToken(userId, refreshToken);
  }

  @MessagePattern({ cmd: 'removeRefreshToken' })
  removeRefreshToken(@Payload() data) {
    const { userId } = data;
    return this.usersService.removeRefreshToken(userId);
  }

  @MessagePattern({ cmd: 'getUserByRefreshToken' })
  getUserByRefreshToken(@Payload() refreshToken: string) {
    return this.usersService.getUserByRefreshToken(refreshToken);
  }

  @EventPattern('paymentCreated')
  paymentCreated(@Payload() data: any) {
    console.log(data);
  }
}
