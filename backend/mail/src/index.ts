import dotenv from "dotenv";
import { startSendOtpConsumer } from "./consumer.js";

dotenv.config();

startSendOtpConsumer().catch((error) => {
  console.error("Failed to start RabbitMQ consumer", error);
  process.exit(1);
});
