import { Kafka, Producer } from 'kafkajs';
import { CustomerEvent } from '@project/contracts';

const kafka = new Kafka({
    clientId: 'customer-service',
    brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
});

let producer: Producer;

export async function initializeProducer(): Promise<void> {
    producer = kafka.producer();
    await producer.connect();
    console.log('Kafka producer connected');
}

export async function publishCustomerEvent(event: CustomerEvent): Promise<void> {
    await producer.send({
        topic: 'customer.events',
        messages: [
            {
                key: event.payload.customerId,
                value: JSON.stringify(event),
            },
        ],
    });
    console.log(`Published event: ${event.eventType} for customer ${event.payload.customerId}`);
}

export async function disconnectProducer(): Promise<void> {
    await producer.disconnect();
}
