import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PlayersService } from './players.service';
import { Player } from './player.entity';
import { ConflictException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('PlayersService', () => {
  let service: PlayersService;
  let repository: Repository<Player>;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlayersService,
        {
          provide: getRepositoryToken(Player),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<PlayersService>(PlayersService);
    repository = module.get<Repository<Player>>(getRepositoryToken(Player));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new player with hashed password', async () => {
      const createPlayerDto = { username: 'testuser', password: 'password123' };
      const player = { id: 1, ...createPlayerDto, wins: 0, losses: 0, score: 0 };

      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(player);
      mockRepository.save.mockResolvedValue(player);

      const result = await service.create(createPlayerDto);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { username: createPlayerDto.username },
      });
      expect(mockRepository.create).toHaveBeenCalled();
      expect(mockRepository.save).toHaveBeenCalled();
      expect(result).toEqual(player);
    });

    it('should throw ConflictException if username already exists', async () => {
      const createPlayerDto = { username: 'testuser', password: 'password123' };
      const existingPlayer = { id: 1, ...createPlayerDto };

      mockRepository.findOne.mockResolvedValue(existingPlayer);

      await expect(service.create(createPlayerDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('findOne', () => {
    it('should return a player by id', async () => {
      const player = { id: 1, username: 'testuser', wins: 5, losses: 2, score: 10 };
      mockRepository.findOne.mockResolvedValue(player);

      const result = await service.findOne(1);

      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(result).toEqual(player);
    });

    it('should throw NotFoundException if player not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findByUsername', () => {
    it('should return a player by username', async () => {
      const player = { id: 1, username: 'testuser' };
      mockRepository.findOne.mockResolvedValue(player);

      const result = await service.findByUsername('testuser');

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { username: 'testuser' },
      });
      expect(result).toEqual(player);
    });

    it('should return null if player not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      const result = await service.findByUsername('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('getLeaderboard', () => {
    it('should return top players ordered by score', async () => {
      const players = [
        { id: 1, username: 'player1', score: 100 },
        { id: 2, username: 'player2', score: 80 },
      ];
      mockRepository.find.mockResolvedValue(players);

      const result = await service.getLeaderboard(10);

      expect(mockRepository.find).toHaveBeenCalledWith({
        order: { score: 'DESC' },
        take: 10,
      });
      expect(result).toEqual(players);
    });
  });

  describe('updateStats', () => {
    it('should update player stats when won', async () => {
      const player = { id: 1, username: 'testuser', wins: 5, losses: 2, score: 10 };
      mockRepository.findOne.mockResolvedValue(player);
      mockRepository.save.mockResolvedValue({ ...player, wins: 6, score: 11 });

      const result = await service.updateStats(1, true, 1);

      expect(result.wins).toBe(6);
      expect(result.score).toBe(11);
    });

    it('should update player stats when lost', async () => {
      const player = { id: 1, username: 'testuser', wins: 5, losses: 2, score: 10 };
      mockRepository.findOne.mockResolvedValue(player);
      mockRepository.save.mockResolvedValue({ ...player, losses: 3 });

      const result = await service.updateStats(1, false, 0);

      expect(result.losses).toBe(3);
      expect(result.score).toBe(10);
    });
  });

  describe('validatePassword', () => {
    it('should return player if password is valid', async () => {
      const password = 'password123';
      const hashedPassword = await bcrypt.hash(password, 10);
      const player = { id: 1, username: 'testuser', password: hashedPassword };

      mockRepository.findOne.mockResolvedValue(player);

      const result = await service.validatePassword('testuser', password);

      expect(result).toBeTruthy();
      expect(result?.username).toBe('testuser');
    });

    it('should return null if username not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      const result = await service.validatePassword('nonexistent', 'password');

      expect(result).toBeNull();
    });

    it('should return null if password is invalid', async () => {
      const player = { 
        id: 1, 
        username: 'testuser', 
        password: await bcrypt.hash('correctpassword', 10) 
      };
      mockRepository.findOne.mockResolvedValue(player);

      const result = await service.validatePassword('testuser', 'wrongpassword');

      expect(result).toBeNull();
    });
  });
});
