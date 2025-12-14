import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { PlayersController } from './players.controller';
import { PlayersService } from './players.service';
import { AuthGuard } from '../auth/auth.guard';

describe('PlayersController', () => {
  let controller: PlayersController;
  let service: PlayersService;

  const mockPlayersService = {
    findOne: jest.fn(),
    getLeaderboard: jest.fn(),
  };

  const mockJwtService = {
    verifyAsync: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlayersController],
      providers: [
        {
          provide: PlayersService,
          useValue: mockPlayersService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        AuthGuard,
      ],
    }).compile();

    controller = module.get<PlayersController>(PlayersController);
    service = module.get<PlayersService>(PlayersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getMe', () => {
    it('should return current user info without password', async () => {
      const user = { sub: 1, username: 'testuser' };
      const player = {
        id: 1,
        username: 'testuser',
        password: 'hashedpassword',
        wins: 5,
        losses: 2,
        score: 10,
        createdAt: new Date(),
      };

      mockPlayersService.findOne.mockResolvedValue(player);

      const result = await controller.getMe(user);

      expect(mockPlayersService.findOne).toHaveBeenCalledWith(1);
      expect(result).not.toHaveProperty('password');
      expect(result.username).toBe('testuser');
    });
  });

  describe('getLeaderboard', () => {
    it('should return top 10 players without passwords', async () => {
      const players = [
        {
          id: 1,
          username: 'player1',
          password: 'hash1',
          wins: 10,
          losses: 2,
          score: 100,
          createdAt: new Date(),
        },
        {
          id: 2,
          username: 'player2',
          password: 'hash2',
          wins: 8,
          losses: 4,
          score: 80,
          createdAt: new Date(),
        },
      ];

      mockPlayersService.getLeaderboard.mockResolvedValue(players);

      const result = await controller.getLeaderboard();

      expect(mockPlayersService.getLeaderboard).toHaveBeenCalledWith(10);
      expect(result).toHaveLength(2);
      expect(result[0]).not.toHaveProperty('password');
      expect(result[1]).not.toHaveProperty('password');
    });
  });
});
