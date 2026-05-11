import amqp, { type Channel, type ChannelModel, type ConsumeMessage } from "amqplib";
import { env } from "../config/env.ts";
import { createEmptyVehicleForUser } from "../services/vehicle.service.ts";

type UserCreatedEvent = {
  type: "USER_CREATED";
  data?: {
    id?: string;
    email?: string;
  };
};

class RabbitConsumer {
  private connection: ChannelModel | null = null;
  private channel: Channel | null = null;

  async connectAndConsume(): Promise<void> {
    const connection = await amqp.connect(env.rabbitMqUrl);
    const channel = await connection.createChannel();
    await channel.assertExchange(env.rabbitMqExchange, "topic", { durable: true });
    await channel.assertQueue(env.userCreatedQueue, { durable: true });
    await channel.bindQueue(
      env.userCreatedQueue,
      env.rabbitMqExchange,
      env.userCreatedRoutingKey,
    );

    await channel.consume(env.userCreatedQueue, (msg) => this.consumeMessage(msg), {
      noAck: false,
    });

    this.connection = connection;
    this.channel = channel;
    console.log("Vehicle Service started consuming USER_CREATED events");
  }

  private async consumeMessage(msg: ConsumeMessage | null): Promise<void> {
    if (!msg || !this.channel) {
      return;
    }

    try {
      const payload = JSON.parse(msg.content.toString()) as UserCreatedEvent;
      if (payload.type !== "USER_CREATED" || !payload.data?.id) {
        this.channel.ack(msg);
        return;
      }

      await createEmptyVehicleForUser(payload.data.id);
      this.channel.ack(msg);
    } catch (error) {
      console.error("Failed to process rabbit message", error);
      this.channel.nack(msg, false, true);
    }
  }
}

export const rabbitConsumer = new RabbitConsumer();
