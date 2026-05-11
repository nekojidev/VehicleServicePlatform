import amqp, { type Channel, type Connection } from "amqplib";
import { env } from "../config/env.ts";

export type UserCreatedEvent = {
  type: "USER_CREATED";
  eventVersion: 1;
  data: {
    id: string;
    email: string;
  };
  meta: {
    occurredAt: string;
  };
};

class RabbitPublisher {
  private connection: Connection | null = null;
  private channel: Channel | null = null;

  async connect(): Promise<void> {
    this.connection = await amqp.connect(env.rabbitMqUrl);
    this.channel = await this.connection.createChannel();
    await this.channel.assertExchange(env.rabbitMqExchange, "topic", { durable: true });
    console.log("User Service connected to RabbitMQ");
  }

  async publishUserCreated(event: UserCreatedEvent): Promise<void> {
    if (!this.channel) {
      throw new Error("RabbitMQ channel is not initialized");
    }

    const published = this.channel.publish(
      env.rabbitMqExchange,
      env.userCreatedRoutingKey,
      Buffer.from(JSON.stringify(event)),
      { persistent: true, contentType: "application/json" },
    );

    if (!published) {
      throw new Error("Failed to publish USER_CREATED event");
    }
  }
}

export const rabbitPublisher = new RabbitPublisher();
