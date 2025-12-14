import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Player } from '../players/player.entity';

export enum DuelAction {
  ATTACK = 'attack',
  DEFEND = 'defend',
  DODGE = 'dodge',
}

export enum DuelStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
}

@Entity('duels')
export class Duel {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  challengerId: number;

  @ManyToOne(() => Player)
  @JoinColumn({ name: 'challengerId' })
  challenger: Player;

  @Column()
  targetId: number;

  @ManyToOne(() => Player)
  @JoinColumn({ name: 'targetId' })
  target: Player;

  @Column({ type: 'enum', enum: DuelAction, nullable: true })
  challengerAction: DuelAction | null;

  @Column({ type: 'enum', enum: DuelAction, nullable: true })
  targetAction: DuelAction | null;

  @Column({ type: 'enum', enum: DuelStatus, default: DuelStatus.PENDING })
  status: DuelStatus;

  @Column({ type: 'int', nullable: true })
  winnerId: number | null;

  @Column({ type: 'boolean', default: false })
  bonusApplied: boolean;

  @Column({ type: 'varchar', nullable: true })
  bonusMessage: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
