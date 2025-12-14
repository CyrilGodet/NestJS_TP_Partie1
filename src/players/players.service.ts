import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Player } from './player.entity';
import { CreatePlayerDto } from './create-player.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class PlayersService {
  constructor(
    @InjectRepository(Player)
    private playersRepository: Repository<Player>,
  ) {}

  async create(createPlayerDto: CreatePlayerDto): Promise<Player> {
    const existingPlayer = await this.playersRepository.findOne({
      where: { username: createPlayerDto.username },
    });

    if (existingPlayer) {
      throw new ConflictException('Ce nom d\'utilisateur existe déjà');
    }

    const hashedPassword = await bcrypt.hash(createPlayerDto.password, 10);

    const player = this.playersRepository.create({
      username: createPlayerDto.username,
      password: hashedPassword,
    });

    return this.playersRepository.save(player);
  }

  async findOne(id: number): Promise<Player> {
    const player = await this.playersRepository.findOne({ where: { id } });
    
    if (!player) {
      throw new NotFoundException('Joueur non trouvé');
    }

    return player;
  }

  async findByUsername(username: string): Promise<Player | null> {
    return this.playersRepository.findOne({ where: { username } });
  }

  async findAll(): Promise<Player[]> {
    return this.playersRepository.find();
  }

  async getLeaderboard(limit: number = 10): Promise<Player[]> {
    return this.playersRepository.find({
      order: { score: 'DESC' },
      take: limit,
    });
  }

  async updateStats(playerId: number, won: boolean, pointsEarned: number = 1): Promise<Player> {
    const player = await this.findOne(playerId);

    if (won) {
      player.wins += 1;
      player.score += pointsEarned;
    } else {
      player.losses += 1;
    }

    return this.playersRepository.save(player);
  }

  async validatePassword(username: string, password: string): Promise<Player | null> {
    const player = await this.findByUsername(username);
    
    if (!player) {
      return null;
    }

    const isValid = await bcrypt.compare(password, player.password);
    
    if (!isValid) {
      return null;
    }

    return player;
  }
}
