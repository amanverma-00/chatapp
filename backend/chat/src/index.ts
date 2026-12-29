import express from "express";
import dotenv from "dotenv";
import connectDb from "./config/db.js";
import chatRoutes from "./routes/chat.js";
import cors from "cors";
import { app, server } from "./config/socket.js";

dotenv.config();

connectDb();

app.use(express.json());

app.use(cors());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/v1", chatRoutes);

const port = Number(process.env.PORT || 5002);

server.listen(port, "0.0.0.0", () => {
  console.log(`Server is running on port ${port}`);
});
