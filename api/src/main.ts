import express from "express";
import mongoose from "mongoose";
import bodyParser from "body-parser";
import cors from "cors";
import { weatherRouter } from "./weather.router";
import { userRouter } from "./user.router";

const PORT = process.env.PORT || 3000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/weather";

async function bootstrap() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");

  const app = express();
  app.use(cors());
  app.use(bodyParser.json());

  app.use("/weather", weatherRouter);
  app.use("/users", userRouter);
  app.get("/health", (req, res) => res.json({ status: "ok" }));
  app.get("/", (req, res) => res.send("Weather API running"));

  app.listen(PORT, () => console.log(`API listening on ${PORT}`));
}

bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
