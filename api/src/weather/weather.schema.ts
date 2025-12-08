import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type WeatherDocument = Weather & Document;

@Schema()
export class Weather {
  @Prop()
  timestamp: Date;

  @Prop()
  temperature: number;

  @Prop()
  windSpeed: number;
}

export const WeatherSchema = SchemaFactory.createForClass(Weather);
