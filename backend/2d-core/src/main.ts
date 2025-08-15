import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import * as cookieParser from 'cookie-parser';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe());

  app.use(cookieParser());

  const configService = app.get(ConfigService);
  const FRONTEND_MAIN_URL = configService.get<string>('FRONTEND_MAIN_URL');

  app.enableCors({ origin: FRONTEND_MAIN_URL });

  const config = new DocumentBuilder()
    .setTitle('2d-core API')
    .setDescription('2d-core API')
    .setVersion('1.0')
    .addTag('swagger')
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, documentFactory);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap().catch(() => {
  console.warn('bootstrap rejected');
});
