import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CommonModule } from './common/common.module';
import { PlayersModule } from './players/players.module';
import { AuthModule } from './auth/auth.module';
import { DuelsModule } from './duels/duels.module';
import { Player } from './players/player.entity';
import { Duel } from './duels/duel.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DATABASE_HOST || 'localhost',
      port: parseInt(process.env.DATABASE_PORT || '5432'),
      username: process.env.DATABASE_USER || 'postgres',
      password: process.env.DATABASE_PASSWORD || 'password',
      database: process.env.DATABASE_NAME || 'nest_arena',
      entities: [Player, Duel],
      synchronize: true, // À désactiver en production
    }),
    CommonModule,
    PlayersModule,
    AuthModule,
    DuelsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
