import dotenv from "dotenv";

dotenv.config();

const requireEnv = (name: string, fallback?: string): string => {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

export const env = {
  port: Number(process.env.PORT ?? 3002),
  mongoUri: requireEnv("MONGO_URI", "mongodb://localhost:27017/vehicle_platform_vehicles"),
  rabbitMqUrl: requireEnv("RABBITMQ_URL", "amqp://guest:guest@localhost:5672"),
  rabbitMqExchange: requireEnv("RABBITMQ_EXCHANGE", "app.events"),
  userCreatedRoutingKey: requireEnv("USER_CREATED_ROUTING_KEY", "user.created"),
  userCreatedQueue: requireEnv("VEHICLE_USER_CREATED_QUEUE", "vehicle.user-created"),
};
