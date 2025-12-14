export class AuthResponseDto {
  access_token: string;
  user: {
    id: number;
    username: string;
    wins: number;
    losses: number;
    score: number;
  };
}
