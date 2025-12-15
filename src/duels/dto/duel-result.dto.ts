export class DuelResultDto {
  duelId: number;
  winnerId: number | null;
  winnerUsername: string | null;
  challengerAction: string;
  targetAction: string;
  result: string;
  bonusApplied: boolean;
  bonusMessage: string | null;
}
