import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class DuelLoggingMiddleware implements NestMiddleware {

  use(req: Request, res: Response, next: NextFunction) {
    // TODO Exercice 3
  }
}
