import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import express, { Request, Response } from 'express';
import { AppModule } from './app.module';

const server = express();
let cachedServer: ((req: Request, res: Response) => void) | null = null;

async function createNestServer() {
  if (cachedServer) {
    return cachedServer;
  }

  const app = await NestFactory.create(AppModule, new ExpressAdapter(server));

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  await app.init();
  cachedServer = server;
  return cachedServer;
}

export default async function handler(req: Request, res: Response) {
  const nestServer = await createNestServer();
  return nestServer(req, res);
}

if (!process.env.VERCEL) {
  createNestServer().then((nestServer) => {
    const port = Number(process.env.PORT) || 4000;
    (nestServer as typeof server).listen(port, '0.0.0.0', () => {
      console.log(`Server is running on http://localhost:${port}/api`);
    });
  });
}