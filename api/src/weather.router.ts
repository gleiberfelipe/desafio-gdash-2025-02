import { Router } from "express";
import { WeatherModel } from "./models/weather.model";

export const weatherRouter = Router();

// middleware: check x-api-key for POST (worker)
weatherRouter.post("/", async (req, res) => {
  const apiKey = process.env.API_KEY || "supersecretworkerkey";
  const provided = req.header("x-api-key");
  if (provided !== apiKey) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const doc = new WeatherModel(req.body);
    await doc.save();
    return res.status(201).json(doc);
  } catch (err) {
    if (err instanceof Error) {
      console.error(err.message);
    } else {
      console.error(err);
    }
  }
});

// public GET (frontend)
weatherRouter.get("/", async (req, res) => {
  const limit = Math.min(Number(req.query.limit || 100), 1000);
  const items = await WeatherModel.find()
    .sort({ timestamp: -1 })
    .limit(limit)
    .lean();
  res.json(items);
});
