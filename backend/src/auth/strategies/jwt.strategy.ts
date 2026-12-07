import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from 'node_modules/@nestjs/config/dist/config.service';
import { ExtractJwt, Strategy } from 'passport-jwt';

export interface JwtUser {
  id: number;
  username: string;
  role: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow('JWT_SECRET'),
    });
  }

  validate(payload: { sub: number; username: string; role: string }): JwtUser {
    return { id: payload.sub, username: payload.username, role: payload.role };
  }
}
