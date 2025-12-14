import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PlayersService } from '../players/players.service';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';

describe('AuthService', () => {
  let service: AuthService;
  let playersService: PlayersService;
  let jwtService: JwtService;

  const mockPlayersService = {
    create: jest.fn(),
    validatePassword: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PlayersService,
          useValue: mockPlayersService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    playersService = module.get<PlayersService>(PlayersService);
    jwtService = module.get<JwtService>(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('signup', () => {
    it('should create a new player and return token', async () => {
      const createPlayerDto = { username: 'testuser', password: 'password123' };
      const player = {
        id: 1,
        username: 'testuser',
        wins: 0,
        losses: 0,
        score: 0,
      };
      const token = 'jwt-token';

      mockPlayersService.create.mockResolvedValue(player);
      mockJwtService.sign.mockReturnValue(token);

      const result = await service.signup(createPlayerDto);

      expect(mockPlayersService.create).toHaveBeenCalledWith(createPlayerDto);
      expect(mockJwtService.sign).toHaveBeenCalledWith({
        sub: player.id,
        username: player.username,
      });
      expect(result.access_token).toBe(token);
      expect(result.user.username).toBe('testuser');
    });
  });

  describe('login', () => {
    it('should validate credentials and return token', async () => {
      const loginDto = { username: 'testuser', password: 'password123' };
      const player = {
        id: 1,
        username: 'testuser',
        wins: 5,
        losses: 2,
        score: 10,
      };
      const token = 'jwt-token';

      mockPlayersService.validatePassword.mockResolvedValue(player);
      mockJwtService.sign.mockReturnValue(token);

      const result = await service.login(loginDto);

      expect(mockPlayersService.validatePassword).toHaveBeenCalledWith(
        loginDto.username,
        loginDto.password,
      );
      expect(result.access_token).toBe(token);
      expect(result.user.username).toBe('testuser');
    });

    it('should throw UnauthorizedException if credentials are invalid', async () => {
      const loginDto = { username: 'testuser', password: 'wrongpassword' };

      mockPlayersService.validatePassword.mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
