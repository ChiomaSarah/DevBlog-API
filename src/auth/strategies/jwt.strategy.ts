import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET!,
    });
  }

  async validate(payload: { id: string }) {
    const user = await this.usersService.findById(payload.id);
    if (!user) {
      throw new UnauthorizedException(
        'You must be logged in to view this resource.',
      );
    }

    return {
      userId: user._id.toString(),
      username: user.username,
    };
  }
}
