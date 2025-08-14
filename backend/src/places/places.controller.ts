// src/places/places.controller.ts

import { Controller, Get, Post, Body } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import * as https from 'https';

@Controller('api/places')
export class PlacesController {
  constructor(private prisma: PrismaService) {}

  private async reverseGeocode(lat: number, lng: number): Promise<string> {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lng}&lon=${lat}&accept-language=ru&zoom=10`;

    return new Promise((resolve, reject) => {
      const req = https.get(
        url,
        {
          headers: {
            // ✅ Обязательно: идентифицируй своё приложение
            'User-Agent': 'MyCitiesApp/1.0 (sdk333.ru@yandex.ru)', // ← Замени на своё
            'Accept-Language': 'ru',
          },
        },
        (res) => {
          let data = '';
          res.on('data', (chunk) => (data += chunk));
          res.on('end', () => {
            try {
              const json = JSON.parse(data);
              const displayName = json.display_name;
              if (displayName) {
                resolve(displayName);
              } else {
                resolve(`Место ${lng.toFixed(4)}, ${lat.toFixed(4)}`);
              }
            } catch (err) {
              console.error('Ошибка парсинга JSON:', data);
              reject(new Error(`Не удалось распарсить ответ: ${err.message}`));
            }
          });
        },
      );

      req.on('error', (err) => {
        console.error('Ошибка запроса к Nominatim:', err.message);
        reject(err);
      });
    });
  }

  @Post()
  async addPlace(@Body() body: { lat: number; lng: number }) {
    const { lat, lng } = body;
    const name = await this.reverseGeocode(lat, lng);
    const point = `POINT(${lng} ${lat})`;

    return this.prisma.visitedPlace.create({
      data: {
        name,
        location: point,
      },
    });
  }

  @Get()
  async getAllPlaces() {
    return this.prisma.visitedPlace.findMany();
  }
}
