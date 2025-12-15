export class DuelResponseDto {
  id: number;
  challengerId: number;
  challengerUsername: string;
  targetId: number;
  targetUsername: string;
  challengerAction: string | null;
  targetAction: string | null;
  status: string;
  winnerId: number | null;
  winnerUsername: string | null;
  bonusApplied: boolean;
  bonusMessage: string | null;
  createdAt: Date;
}
