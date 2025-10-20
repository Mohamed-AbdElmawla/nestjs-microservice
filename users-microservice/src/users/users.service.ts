import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/typeorm/entities/User';
import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dtos/CreateUser.dto';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dtos/login.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private usersRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async createUser(createUserDto: CreateUserDto) {
    const { password, ...rest } = createUserDto;
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = this.usersRepository.create({
      ...rest,
      password: hashedPassword,
    });
    const savedUser = await this.usersRepository.save(newUser);
    
    // Return user without password
    const { password: _, ...userWithoutPassword } = savedUser;
    return userWithoutPassword;
  }

  getUserById(userId: string) {
    return this.usersRepository.findOne({
      where: { id: userId },
      relations: ['payments'],
    });
  }
  
  async getUserByEmail(userEmail: string) {
    console.log(`search for ${userEmail}`);
    const user = await this.usersRepository.findOne({
      where: { email: userEmail },
    });
    console.log(`found user:`, user);
    return user;
  }
  
  async validUser(loginDto: LoginDto): Promise<boolean> {
    const user = await this.getUserByEmail(loginDto.email);
    if (!user) return false;
    
    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    
    return isPasswordValid;
  }

  async getUserProfile(userId: string) {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      relations: ['payments'],
    });
    
    if (!user) {
      return null;
    }
    
    
    const { password, ...userProfile } = user;
    return userProfile;
  }


  async setRefreshToken(userId: string, refreshToken: string) {
    
    console.log('setRefreshToken called but not implemented yet');
  }

  async removeRefreshToken(userId: string) {
    
    console.log('removeRefreshToken called but not implemented yet');
  }

  async getUserByRefreshToken(refreshToken: string) {
    console.log('getUserByRefreshToken called but not implemented yet');
    return null;
  }
}
