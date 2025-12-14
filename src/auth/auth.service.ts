import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PlayersService } from '../players/players.service';
import { CreatePlayerDto } from '../players/create-player.dto';
import { LoginDto } from './login.dto';
import { AuthResponseDto } from './auth-response.dto';

@Injectable()
export class AuthService {
  constructor(
    private playersService: PlayersService,
    private jwtService: JwtService,
  ) {}

  async signup(createPlayerDto: CreatePlayerDto): Promise<AuthResponseDto> {
    const player = await this.playersService.create(createPlayerDto);
    return this.generateToken(player);
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const player = await this.playersService.validatePassword(
      loginDto.username,
      loginDto.password,
    );

    if (!player) {
      throw new UnauthorizedException('Identifiants invalides');
    }

    return this.generateToken(player);
  }

  private generateToken(player: any): AuthResponseDto {
    const payload = { sub: player.id, username: player.username };
    const access_token = this.jwtService.sign(payload);

    return {
      access_token,
      user: {
        id: player.id,
        username: player.username,
        wins: player.wins,
        losses: player.losses,
        score: player.score,
      },
    };
  }
}
