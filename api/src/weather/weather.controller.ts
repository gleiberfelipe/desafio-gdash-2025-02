import { Controller, Get, Post, Body, Headers, Query } from '@nestjs/common';
import { WeatherService } from './weather.service';

@Controller('weather')
export class WeatherController {
  constructor(private readonly service: WeatherService) {}

  @Get()
  async find(@Query('limit') limit = 50) {
    return this.service.find(Number(limit));
  }

  @Post()
  async create(@Body() body: any, @Headers('x-api-key') key: string) {
    return this.service.create(body, key);
  }
}
