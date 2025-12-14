import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Duel, DuelAction, DuelStatus } from './duel.entity';
import { PlayersService } from '../players/players.service';
import { PlayActionDto } from './dto/play-action.dto';
import { DuelResultDto } from './dto/duel-result.dto';

@Injectable()
export class DuelsService {
  constructor(
    @InjectRepository(Duel)
    private duelsRepository: Repository<Duel>,
    private readonly playersService: PlayersService,
  ) {}

  /**
   * Détermine si l'action A gagne contre l'action B
   * @param actionA - Première action
   * @param actionB - Deuxième action
   * @returns true si A gagne contre B
   */
  private winsAgainst(actionA: DuelAction, actionB: DuelAction): boolean {
    // TODO Exercie 1.1
  }


  /**
   * Crée un nouveau duel entre deux joueurs
   * @param challengerId - Id du joueur qui lance le défi
   * @param targetId - Id du joueur ciblé
   * @returns Le duel créé
   */
  async challenge(challengerId: number, targetId: number): Promise<Duel> {
    // TODO Exercice 1.2
  }

  /**
   * Résout un duel et détermine le gagnant
   * @param duel - Le duel à résoudre
   * @returns Le résultat du duel
   */
  private async resolveDuel(duel: Duel): Promise<any> {
    // TODO Exercice 1.3
  }

  /**
   * Permet à un joueur de jouer son action dans un duel
   * @param duelId - Id du duel
   * @param playerId - Id du joueur qui joue
   * @param playActionDto - L'action choisie
   * @returns Le résultat du duel (si les deux ont joué) ou le duel en attente
   */
  async play(duelId: number, playerId: number, playActionDto: PlayActionDto): Promise<any> {
    // TODO Exercice 1.4
  }

  
  /**
   * Met à jour les statistiques des joueurs après un duel
   * @param duelId - Id du duel
   * @param pointsEarned - Points gagnés par le vainqueur
   */
  async updatePlayerStats(duelId: number, pointsEarned: number): Promise<void> {
    // TODO Exercice 1.5
  }

  /**
   * Récupère l'historique des duels d'un joueur
   * @param playerId - Id du joueur
   * @returns La liste des duels du joueur
   */
  async getMyDuels(playerId: number): Promise<Duel[]> {
    return this.duelsRepository.find({
      where: [
        { challengerId: playerId },
        { targetId: playerId },
      ],
      relations: ['challenger', 'target'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Récupère un duel par son Id
   * @param duelId - Id du duel
   * @returns Le duel
   */
  async findOne(duelId: number): Promise<Duel> {
    const duel = await this.duelsRepository.findOne({
      where: { id: duelId },
      relations: ['challenger', 'target'],
    });

    if (!duel) {
      throw new NotFoundException('Duel non trouvé');
    }

    return duel;
  }

  /**
   * Récupère tous les duels en attente d'un joueur
   * @param playerId - Id du joueur
   * @returns La liste des duels en attente
   */
  async getPendingDuels(playerId: number): Promise<Duel[]> {
    return this.duelsRepository.find({
      where: [
        { targetId: playerId, status: DuelStatus.PENDING },
        { challengerId: playerId, status: DuelStatus.PENDING },
      ],
      relations: ['challenger', 'target'],
      order: { createdAt: 'DESC' },
    });
  }
}
