import { IsEnum } from 'class-validator';
import { DuelAction } from '../duel.entity';

export class PlayActionDto {
  @IsEnum(DuelAction, { message: 'Action invalide. Choisissez: attack, defend, ou dodge' })
  action: DuelAction;
}
