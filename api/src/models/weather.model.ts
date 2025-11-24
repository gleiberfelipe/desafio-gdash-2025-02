import mongoose from "mongoose";

const WeatherSchema = new mongoose.Schema(
  {
    timestamp: { type: Date, required: true },
    source: { type: String, required: true },
    lat: Number,
    lon: Number,
    temperature: Number,
    humidity: Number,
    windSpeed: Number,
    raw: Object,
  },
  { timestamps: true }
);

export const WeatherModel = mongoose.model("Weather", WeatherSchema);
