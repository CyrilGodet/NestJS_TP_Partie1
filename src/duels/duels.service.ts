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
   * Crée un nouveau duel entre deux joueurs
   * @param challengerId - ID du joueur qui lance le défi
   * @param targetId - ID du joueur ciblé
   * @returns Le duel créé
   */
  async challenge(challengerId: number, targetId: number): Promise<Duel> {
    const challenger = await this.playersService.findOne(challengerId);
    const target = await this.playersService.findOne(targetId);

    if (challengerId === targetId) {
      throw new BadRequestException('Vous ne pouvez pas vous défier vous-même');
    }

    const duel = this.duelsRepository.create({
      challengerId,
      targetId,
      status: DuelStatus.PENDING,
    });

    return this.duelsRepository.save(duel);
  }

  /**
   * Permet à un joueur de jouer son action dans un duel
   * @param duelId - ID du duel
   * @param playerId - ID du joueur qui joue
   * @param playActionDto - L'action choisie
   * @returns Le résultat du duel (si les deux ont joué) ou le duel en attente
   */
  async play(duelId: number, playerId: number, playActionDto: PlayActionDto): Promise<any> {
    const duel = await this.duelsRepository.findOne({
      where: { id: duelId },
      relations: ['challenger', 'target'],
    });

    if (!duel) {
      throw new NotFoundException('Duel non trouvé');
    }

    if (duel.challengerId !== playerId && duel.targetId !== playerId) {
      throw new BadRequestException('Vous ne faites pas partie de ce duel');
    }

    if (duel.status === DuelStatus.COMPLETED) {
      throw new BadRequestException('Ce duel est déjà terminé');
    }

    if (duel.challengerId === playerId && duel.challengerAction !== null) {
      throw new BadRequestException('Vous avez déjà joué votre action');
    }
    if (duel.targetId === playerId && duel.targetAction !== null) {
      throw new BadRequestException('Vous avez déjà joué votre action');
    }

    if (duel.challengerId === playerId) {
      duel.challengerAction = playActionDto.action;
    } 
    else {
      duel.targetAction = playActionDto.action;
    }

    await this.duelsRepository.save(duel);

    if (duel.challengerAction !== null && duel.targetAction !== null) {
      return this.resolveDuel(duel);
    }

    return {
      duelId: duel.id,
      message: 'Action enregistrée. En attente de l\'adversaire...',
      status: 'pending',
    };
  }

  /**
   * Résout un duel et détermine le gagnant
   * @param duel - Le duel à résoudre
   * @returns Le résultat du duel
   */
  private async resolveDuel(duel: Duel): Promise<any> {
    const challengerAction = duel.challengerAction!;
    const targetAction = duel.targetAction!;

    let winnerId: number | null = null;
    let result: string;

    if (challengerAction === targetAction) {
      result = 'Égalité !';
      winnerId = null;
    } 
    else if (this.winsAgainst(challengerAction, targetAction)) {
      winnerId = duel.challengerId;
      result = `${duel.challenger.username} gagne !`;
    } 
    else {
      winnerId = duel.targetId;
      result = `${duel.target.username} gagne !`;
    }

    duel.winnerId = winnerId;
    duel.status = DuelStatus.COMPLETED;
    await this.duelsRepository.save(duel);

    const duelResult = {
      duelId: duel.id,
      winnerId,
      winnerUsername: winnerId ? (winnerId === duel.challengerId ? duel.challenger.username : duel.target.username) : null,
      challengerAction,
      targetAction,
      result,
      bonusApplied: false,
      bonusMessage: null,
      pointsEarned: 1,
    };

    return duelResult;
  }

  /**
   * Détermine si l'action A gagne contre l'action B
   * @param actionA - Première action
   * @param actionB - Deuxième action
   * @returns true si A gagne contre B
   */
  private winsAgainst(actionA: DuelAction, actionB: DuelAction): boolean {
    const rules = {
      [DuelAction.ATTACK]: DuelAction.DODGE,
      [DuelAction.DODGE]: DuelAction.DEFEND,
      [DuelAction.DEFEND]: DuelAction.ATTACK,
    };

    return rules[actionA] === actionB;
  }

  /**
   * Met à jour les statistiques des joueurs après un duel
   * @param duelId - ID du duel
   * @param pointsEarned - Points gagnés par le vainqueur
   */
  async updatePlayerStats(duelId: number, pointsEarned: number): Promise<void> {
    const duel = await this.duelsRepository.findOne({ where: { id: duelId } });

    if (!duel || duel.status !== DuelStatus.COMPLETED) {
      throw new BadRequestException('Le duel doit être terminé pour mettre à jour les stats');
    }

    if (duel.winnerId) {
      await this.playersService.updateStats(duel.winnerId, true, pointsEarned);
      
      const loserId = duel.winnerId === duel.challengerId ? duel.targetId : duel.challengerId;
      await this.playersService.updateStats(loserId, false, 0);
    }
  }

  /**
   * Récupère l'historique des duels d'un joueur
   * @param playerId - ID du joueur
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
   * Récupère un duel par son ID
   * @param duelId - ID du duel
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
   * @param playerId - ID du joueur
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
