import { Consumer, Kafka } from 'kafkajs';
import { CustomerService } from '../services/customer.service';
import { CustomerEvent, TOPICS } from '@project/contracts';

const kafka = new Kafka({
    clientId: 'customer-service',
    brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
});

let consumer: Consumer | undefined;

export async function initializeCustomerConsumer(customerService: CustomerService): Promise<void> {
    consumer = kafka.consumer({ groupId: process.env.KAFKA_GROUP_ID || 'customer-service' });
    await consumer.connect();
    await consumer.subscribe({ topic: TOPICS.CUSTOMER_EVENTS, fromBeginning: true });

    await consumer.run({
        eachMessage: async ({ message }) => {
            if (!message.value) {
                return;
            }

            try {
                const { eventType, payload } = JSON.parse(message.value.toString()) as CustomerEvent;
                console.log(`Consumed event: ${eventType} for customer ${payload.customerId}`);

                if (eventType === 'CUSTOMER_EXISTENCE_REQUESTED') {
                    customerService.checkExistence(payload.customerId, payload.correlationId);
                }

            } catch (error) {
                console.error('Failed to process customer event:', error);
            }
        },
    });

    console.log('Kafka customer consumer connected');
}

export async function disconnectConsumer(): Promise<void> {
    await consumer?.disconnect();
}
