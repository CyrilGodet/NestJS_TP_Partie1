import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class BonusInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        // Si c'est un résultat de duel, ajouter un bonus aléatoire
        if (data && data.winnerId !== undefined) {
          const random = Math.random();
          
          if (random < 0.1) {
            // 10% de chance de critique (double les points)
            data.bonusApplied = true;
            data.bonusMessage = 'COUP CRITIQUE ! Points doublés !';
            data.pointsEarned = (data.pointsEarned || 1) * 2;
          } else if (random < 0.15) {
            // 5% de chance de fail (aucun point)
            data.bonusApplied = true;
            data.bonusMessage = 'FAIL ! Aucun point gagné...';
            data.pointsEarned = 0;
          } else if (random < 0.25) {
            // 10% de chance de bonus +1 point
            data.bonusApplied = true;
            data.bonusMessage = 'Bonus ! +1 point supplémentaire';
            data.pointsEarned = (data.pointsEarned || 1) + 1;
          }
        }
        
        return data;
      }),
    );
  }
}
