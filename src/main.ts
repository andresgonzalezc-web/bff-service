import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS para que el cliente React (Vite, puerto 5173) pueda consumir el BFF.
  app.enableCors();

  await app.listen(3000);
  console.log('BFF Sismos escuchando en http://localhost:3000/api/sismos');
}
bootstrap();
