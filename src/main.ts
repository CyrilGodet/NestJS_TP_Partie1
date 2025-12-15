import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/http-exception.filter';
import { LoggingInterceptor } from './common/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  
  // Validation globale
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Filtre d'exceptions global
  app.useGlobalFilters(new AllExceptionsFilter());

  // Intercepteur de logging global
  app.useGlobalInterceptors(new LoggingInterceptor());

  app.enableCors({
    origin: '*', // ATTENTION !!!!!!!!!!!!
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // Servir les fichiers statiques
  app.useStaticAssets(join(__dirname, '..', 'public'));

  // Écouter sur toutes les interfaces réseau (0.0.0.0) pour accepter les connexions externes
  const port = process.env.PORT ?? 3000;

  // Commenter pour l'exercice 5 : duels entre étudiants
  await app.listen(port);

  // Décommenter pour l'exercice 5 : duels entre étudiants
  //await app.listen(port, '0.0.0.0');
  
}
bootstrap();
