import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PlacesController } from './places/places.controller';
import { PrismaService } from 'src/prisma.service';

@Module({
  imports: [],
  controllers: [AppController, PlacesController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
