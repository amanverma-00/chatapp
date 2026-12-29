import amqp from "amqplib";
import nodemailer from "nodemailer";

export const startSendOtpConsumer = async () => {
  const rabbitmqUrl = process.env.RABBITMQ_URL;
  if (!rabbitmqUrl) {
    throw new Error("RABBITMQ_URL is not defined in environment variables");
  }

  const smtpUser = process.env.SMTP_USER;
  const smtpPassword = process.env.SMTP_PASSWORD;
  if (!smtpUser || !smtpPassword) {
    throw new Error("SMTP_USER and SMTP_PASSWORD must be defined");
  }

  const connection = await amqp.connect(rabbitmqUrl);
  const channel = await connection.createChannel();
  const queueName = "send-otp";

  await channel.assertQueue(queueName, { durable: true });
  console.log("Mail service consumer started, listening for OTP emails");

  await channel.consume(queueName, async (msg) => {
    if (!msg) return;

    try {
      const { to, subject, body } = JSON.parse(msg.content.toString());
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: { user: smtpUser, pass: smtpPassword },
      });

      await transporter.sendMail({ from: smtpUser, to, subject, text: body });
      console.log(`OTP mail sent to ${to}`);
      channel.ack(msg);
    } catch (error) {
      console.error("Failed to send OTP email", error);
    }
  });
};
