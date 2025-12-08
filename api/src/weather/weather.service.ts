import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Weather, WeatherDocument } from './weather.schema';

@Injectable()
export class WeatherService {
  constructor(
    @InjectModel(Weather.name) private model: Model<WeatherDocument>,
  ) {}

  async find(limit: number) {
    return this.model.find().sort({ timestamp: -1 }).limit(limit).lean();
  }

  async create(body: any, key: string) {
    if (key !== (process.env.API_KEY || 'supersecretworkerkey')) {
      throw new UnauthorizedException('Invalid API Key');
    }

    const doc = new this.model(body);
    return doc.save();
  }
}
