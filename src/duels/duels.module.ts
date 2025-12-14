import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DuelsService } from './duels.service';
import { DuelsController } from './duels.controller';
import { Duel } from './duel.entity';
import { PlayersModule } from '../players/players.module';
import { DuelLoggingMiddleware } from './duel-logging.middleware';

@Module({
  imports: [TypeOrmModule.forFeature([Duel]), PlayersModule],
  controllers: [DuelsController],
  providers: [DuelsService],
})
export class DuelsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(DuelLoggingMiddleware).forRoutes('duels');
  }
}
