import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DuelsService } from './duels.service';
import { Duel, DuelAction, DuelStatus } from './duel.entity';
import { PlayersService } from '../players/players.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('DuelsService', () => {
  let service: DuelsService;
  let repository: Repository<Duel>;
  let playersService: PlayersService;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
  };

  const mockPlayersService = {
    findOne: jest.fn(),
    updateStats: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DuelsService,
        {
          provide: getRepositoryToken(Duel),
          useValue: mockRepository,
        },
        {
          provide: PlayersService,
          useValue: mockPlayersService,
        },
      ],
    }).compile();

    service = module.get<DuelsService>(DuelsService);
    repository = module.get<Repository<Duel>>(getRepositoryToken(Duel));
    playersService = module.get<PlayersService>(PlayersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('challenge', () => {
    it('should create a new duel', async () => {
      const challengerId = 1;
      const targetId = 2;
      const challenger = { id: 1, username: 'player1' };
      const target = { id: 2, username: 'player2' };
      const duel = {
        id: 1,
        challengerId,
        targetId,
        status: DuelStatus.PENDING,
      };

      mockPlayersService.findOne.mockImplementation((id) => {
        if (id === challengerId) return Promise.resolve(challenger);
        if (id === targetId) return Promise.resolve(target);
      });
      mockRepository.create.mockReturnValue(duel);
      mockRepository.save.mockResolvedValue(duel);

      const result = await service.challenge(challengerId, targetId);

      expect(mockPlayersService.findOne).toHaveBeenCalledWith(challengerId);
      expect(mockPlayersService.findOne).toHaveBeenCalledWith(targetId);
      expect(mockRepository.create).toHaveBeenCalled();
      expect(result).toEqual(duel);
    });

    it('should throw error if challenging yourself', async () => {
      const playerId = 1;
      mockPlayersService.findOne.mockResolvedValue({ id: 1, username: 'player1' });

      await expect(service.challenge(playerId, playerId)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('play', () => {
    it('should register player action', async () => {
      const duel = {
        id: 1,
        challengerId: 1,
        targetId: 2,
        challengerAction: null,
        targetAction: null,
        status: DuelStatus.PENDING,
        challenger: { id: 1, username: 'player1' },
        target: { id: 2, username: 'player2' },
      };

      mockRepository.findOne.mockResolvedValue(duel);
      mockRepository.save.mockResolvedValue({
        ...duel,
        challengerAction: DuelAction.ATTACK,
      });

      const result = await service.play(1, 1, { action: DuelAction.ATTACK });

      expect(result.status).toBe('pending');
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should resolve duel when both players have played', async () => {
      const duel = {
        id: 1,
        challengerId: 1,
        targetId: 2,
        challengerAction: DuelAction.ATTACK,
        targetAction: null,
        status: DuelStatus.PENDING,
        challenger: { id: 1, username: 'player1' },
        target: { id: 2, username: 'player2' },
      };

      mockRepository.findOne.mockResolvedValue(duel);
      mockRepository.save.mockImplementation((d) => Promise.resolve(d));

      const result = await service.play(1, 2, { action: DuelAction.DODGE });

      expect(result.winnerId).toBeDefined();
      expect(result.result).toBeDefined();
    });

    it('should throw error if duel not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.play(999, 1, { action: DuelAction.ATTACK }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw error if player already played', async () => {
      const duel = {
        id: 1,
        challengerId: 1,
        targetId: 2,
        challengerAction: DuelAction.ATTACK,
        targetAction: null,
        status: DuelStatus.PENDING,
        challenger: { id: 1, username: 'player1' },
        target: { id: 2, username: 'player2' },
      };

      mockRepository.findOne.mockResolvedValue(duel);

      await expect(
        service.play(1, 1, { action: DuelAction.DEFEND }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw error if duel already completed', async () => {
      const duel = {
        id: 1,
        challengerId: 1,
        targetId: 2,
        challengerAction: DuelAction.ATTACK,
        targetAction: DuelAction.DEFEND,
        status: DuelStatus.COMPLETED,
        challenger: { id: 1, username: 'player1' },
        target: { id: 2, username: 'player2' },
      };

      mockRepository.findOne.mockResolvedValue(duel);

      await expect(
        service.play(1, 1, { action: DuelAction.ATTACK }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('game logic', () => {
    it('should resolve ATTACK beats DODGE', async () => {
      const duel = {
        id: 1,
        challengerId: 1,
        targetId: 2,
        challengerAction: DuelAction.ATTACK,
        targetAction: null,
        status: DuelStatus.PENDING,
        challenger: { id: 1, username: 'player1' },
        target: { id: 2, username: 'player2' },
      };

      mockRepository.findOne.mockResolvedValue(duel);
      mockRepository.save.mockImplementation((d) => Promise.resolve(d));

      const result = await service.play(1, 2, { action: DuelAction.DODGE });

      expect(result.winnerId).toBe(1);
    });

    it('should resolve DODGE beats DEFEND', async () => {
      const duel = {
        id: 1,
        challengerId: 1,
        targetId: 2,
        challengerAction: DuelAction.DODGE,
        targetAction: null,
        status: DuelStatus.PENDING,
        challenger: { id: 1, username: 'player1' },
        target: { id: 2, username: 'player2' },
      };

      mockRepository.findOne.mockResolvedValue(duel);
      mockRepository.save.mockImplementation((d) => Promise.resolve(d));

      const result = await service.play(1, 2, { action: DuelAction.DEFEND });

      expect(result.winnerId).toBe(1);
    });

    it('should resolve DEFEND beats ATTACK', async () => {
      const duel = {
        id: 1,
        challengerId: 1,
        targetId: 2,
        challengerAction: DuelAction.DEFEND,
        targetAction: null,
        status: DuelStatus.PENDING,
        challenger: { id: 1, username: 'player1' },
        target: { id: 2, username: 'player2' },
      };

      mockRepository.findOne.mockResolvedValue(duel);
      mockRepository.save.mockImplementation((d) => Promise.resolve(d));

      const result = await service.play(1, 2, { action: DuelAction.ATTACK });

      expect(result.winnerId).toBe(1);
    });

    it('should resolve draw when same actions', async () => {
      const duel = {
        id: 1,
        challengerId: 1,
        targetId: 2,
        challengerAction: DuelAction.ATTACK,
        targetAction: null,
        status: DuelStatus.PENDING,
        challenger: { id: 1, username: 'player1' },
        target: { id: 2, username: 'player2' },
      };

      mockRepository.findOne.mockResolvedValue(duel);
      mockRepository.save.mockImplementation((d) => Promise.resolve(d));

      const result = await service.play(1, 2, { action: DuelAction.ATTACK });

      expect(result.winnerId).toBeNull();
      expect(result.result).toContain('Égalité');
    });
  });

  describe('updatePlayerStats', () => {
    it('should update winner and loser stats', async () => {
      const duel = {
        id: 1,
        challengerId: 1,
        targetId: 2,
        winnerId: 1,
        status: DuelStatus.COMPLETED,
      };

      mockRepository.findOne.mockResolvedValue(duel);
      mockPlayersService.updateStats.mockResolvedValue({});

      await service.updatePlayerStats(1, 2);

      expect(mockPlayersService.updateStats).toHaveBeenCalledWith(1, true, 2);
      expect(mockPlayersService.updateStats).toHaveBeenCalledWith(2, false, 0);
    });
  });

  describe('getMyDuels', () => {
    it('should return player duels', async () => {
      const duels = [
        { id: 1, challengerId: 1, targetId: 2 },
        { id: 2, challengerId: 2, targetId: 1 },
      ];

      mockRepository.find.mockResolvedValue(duels);

      const result = await service.getMyDuels(1);

      expect(result).toHaveLength(2);
      expect(mockRepository.find).toHaveBeenCalled();
    });
  });

  describe('getPendingDuels', () => {
    it('should return pending duels for player', async () => {
      const duels = [
        { id: 1, challengerId: 1, targetId: 2, status: DuelStatus.PENDING },
      ];

      mockRepository.find.mockResolvedValue(duels);

      const result = await service.getPendingDuels(2);

      expect(result).toHaveLength(1);
    });
  });
});
