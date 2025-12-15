import { Controller, Get, UseGuards } from '@nestjs/common';
import { PlayersService } from './players.service';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../common/current-user.decorator';
import { PlayerResponseDto } from './player-response.dto';

@Controller('players')
export class PlayersController {
  constructor(private readonly playersService: PlayersService) {}

  @Get('me')
  @UseGuards(AuthGuard)
  async getMe(@CurrentUser() user: any): Promise<PlayerResponseDto> {
    const player = await this.playersService.findOne(user.sub);
    return this.toResponseDto(player);
  }

  @Get('leaderboard')
  async getLeaderboard(): Promise<PlayerResponseDto[]> {
    const players = await this.playersService.getLeaderboard(10);
    return players.map(player => this.toResponseDto(player));
  }

  @Get()
  async getAllPlayers(): Promise<PlayerResponseDto[]> {
    const players = await this.playersService.findAll();
    return players.map(player => this.toResponseDto(player));
  }

  private toResponseDto(player: any): PlayerResponseDto {
    const { password, ...result } = player;
    return result;
  }
}
