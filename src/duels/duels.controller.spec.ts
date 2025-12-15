import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { DuelsController } from './duels.controller';
import { DuelsService } from './duels.service';
import { DuelAction, DuelStatus } from './duel.entity';
import { AuthGuard } from '../auth/auth.guard';

describe('DuelsController', () => {
  let controller: DuelsController;
  let service: DuelsService;

  const mockDuelsService = {
    challenge: jest.fn(),
    play: jest.fn(),
    getMyDuels: jest.fn(),
    getPendingDuels: jest.fn(),
    findOne: jest.fn(),
    updatePlayerStats: jest.fn(),
  };

  const mockJwtService = {
    verifyAsync: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DuelsController],
      providers: [
        {
          provide: DuelsService,
          useValue: mockDuelsService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        AuthGuard,
      ],
    }).compile();

    controller = module.get<DuelsController>(DuelsController);
    service = module.get<DuelsService>(DuelsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('challenge', () => {
    it('should create a new duel', async () => {
      const user = { sub: 1, username: 'player1' };
      const targetId = 2;
      const duel = {
        id: 1,
        challengerId: 1,
        targetId: 2,
        challenger: { username: 'player1' },
        target: { username: 'player2' },
        status: DuelStatus.PENDING,
        createdAt: new Date(),
      };

      mockDuelsService.challenge.mockResolvedValue(duel);

      const result = await controller.challenge(user, targetId);

      expect(mockDuelsService.challenge).toHaveBeenCalledWith(1, targetId);
      expect(result.challengerUsername).toBe('player1');
      expect(result.targetUsername).toBe('player2');
    });
  });

  describe('play', () => {
    it('should play action and return pending status', async () => {
      const user = { sub: 1, username: 'player1' };
      const duelId = 1;
      const playActionDto = { action: DuelAction.ATTACK };
      const playResult = {
        duelId: 1,
        message: 'Action enregistrée. En attente de l\'adversaire...',
        status: 'pending',
      };

      mockDuelsService.play.mockResolvedValue(playResult);

      const result = await controller.play(user, duelId, playActionDto);

      expect(mockDuelsService.play).toHaveBeenCalledWith(1, 1, playActionDto);
      expect(result.status).toBe('pending');
    });

    it('should play action and return duel result with stats update', async () => {
      const user = { sub: 1, username: 'player1' };
      const duelId = 1;
      const playActionDto = { action: DuelAction.ATTACK };
      const duelResult = {
        duelId: 1,
        winnerId: 1,
        winnerUsername: 'player1',
        challengerAction: DuelAction.ATTACK,
        targetAction: DuelAction.DODGE,
        result: 'player1 gagne !',
        bonusApplied: false,
        bonusMessage: null,
        pointsEarned: 1,
      };

      mockDuelsService.play.mockResolvedValue(duelResult);
      mockDuelsService.updatePlayerStats.mockResolvedValue(undefined);

      const result = await controller.play(user, duelId, playActionDto);

      expect(mockDuelsService.updatePlayerStats).toHaveBeenCalledWith(1, 1);
      expect(result.winnerId).toBe(1);
    });
  });

  describe('getMyDuels', () => {
    it('should return player duels', async () => {
      const user = { sub: 1, username: 'player1' };
      const duels = [
        {
          id: 1,
          challengerId: 1,
          targetId: 2,
          challenger: { username: 'player1' },
          target: { username: 'player2' },
          status: DuelStatus.COMPLETED,
          winnerId: 1,
          createdAt: new Date(),
        },
      ];

      mockDuelsService.getMyDuels.mockResolvedValue(duels);

      const result = await controller.getMyDuels(user);

      expect(mockDuelsService.getMyDuels).toHaveBeenCalledWith(1);
      expect(result).toHaveLength(1);
      expect(result[0].challengerUsername).toBe('player1');
    });
  });

  describe('getPendingDuels', () => {
    it('should return pending duels', async () => {
      const user = { sub: 1, username: 'player1' };
      const duels = [
        {
          id: 1,
          challengerId: 2,
          targetId: 1,
          challenger: { username: 'player2' },
          target: { username: 'player1' },
          status: DuelStatus.PENDING,
          createdAt: new Date(),
        },
      ];

      mockDuelsService.getPendingDuels.mockResolvedValue(duels);

      const result = await controller.getPendingDuels(user);

      expect(mockDuelsService.getPendingDuels).toHaveBeenCalledWith(1);
      expect(result).toHaveLength(1);
    });
  });

  describe('getDuel', () => {
    it('should return a specific duel', async () => {
      const duelId = 1;
      const duel = {
        id: 1,
        challengerId: 1,
        targetId: 2,
        challenger: { username: 'player1' },
        target: { username: 'player2' },
        status: DuelStatus.COMPLETED,
        winnerId: 1,
        createdAt: new Date(),
      };

      mockDuelsService.findOne.mockResolvedValue(duel);

      const result = await controller.getDuel(duelId);

      expect(mockDuelsService.findOne).toHaveBeenCalledWith(1);
      expect(result.id).toBe(1);
      expect(result.winnerUsername).toBe('player1');
    });
  });
});
