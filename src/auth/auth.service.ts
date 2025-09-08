import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UsersService } from 'src/users/users.service';
import { UserType } from 'src/types';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  public async signUp(
    registerDto: RegisterDto,
  ): Promise<{ token: string; user: UserType }> {
    const { username, password } = registerDto;

    const existingUser = await this.usersService.findByUsername(username);
    if (existingUser) {
      throw new ConflictException(
        'Username taken! Try a name unique to only you.',
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.usersService.createUser({
      username,
      password: hashedPassword,
    });

    const token = this.jwtService.sign({ id: user._id });

    return {
      token,
      user: {
        _id: user._id.toString(),
        username: user.username,
      },
    };
  }

  public async signIn(
    loginDto: LoginDto,
  ): Promise<{ token: string; user: UserType }> {
    const { username, password } = loginDto;

    const user = await this.usersService.findByUsername(username);
    if (!user) {
      throw new UnauthorizedException('User not found!');
    }

    const isPasswordMatched = await bcrypt.compare(password, user.password);
    if (!isPasswordMatched) {
      throw new UnauthorizedException('Invalid Credentials.');
    }

    const token = this.jwtService.sign({ id: user._id });

    return {
      token,
      user: {
        _id: user._id.toString(),
        username: user.username,
      },
    };
  }
}
