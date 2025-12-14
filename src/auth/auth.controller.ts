import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreatePlayerDto } from '../players/create-player.dto';
import { LoginDto } from './login.dto';
import { AuthResponseDto } from './auth-response.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  async signup(@Body() createPlayerDto: CreatePlayerDto): Promise<AuthResponseDto> {
    return this.authService.signup(createPlayerDto);
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(loginDto);
  }
}
