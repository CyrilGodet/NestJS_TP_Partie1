import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class DuelLoggingMiddleware implements NestMiddleware {

  use(req: Request, res: Response, next: NextFunction) {
    if (req.path.includes('/duels')) {
      console.log(`Duel action: ${req.method} ${req.path}`);
      
      if (req.body && Object.keys(req.body).length > 0) {
        console.log(`Body: ${JSON.stringify(req.body)}`);
      }
    }
    
    next();
  }
}
