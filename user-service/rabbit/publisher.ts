import amqp, { type Channel, type ChannelModel } from "amqplib";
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
  private connection: ChannelModel | null = null;
  private channel: Channel | null = null;

  async connect(): Promise<void> {
    const connection = await amqp.connect(env.rabbitMqUrl);
    const channel = await connection.createChannel();
    await channel.assertExchange(env.rabbitMqExchange, "topic", { durable: true });

    this.connection = connection;
    this.channel = channel;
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
