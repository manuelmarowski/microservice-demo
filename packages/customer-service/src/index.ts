import express from 'express';
import { initializeCustomerConsumer } from './kafka/consumer';
import { disconnectProducer, initializeProducer } from './kafka/producer';
import { createCustomerRouter } from './routes/customer.route';
import { CustomerService } from './services/customer.service';

const app = express();
const PORT = Number(process.env.PORT || 3001);
const customerService = new CustomerService();

app.use(express.json());

app.get('/health', (_req, res) => {
    res.json({ status: 'healthy', service: 'customer-service' });
});

app.use('/api/customers', createCustomerRouter(customerService));

async function bootstrap(): Promise<void> {
    try {
        await initializeProducer();
        await initializeCustomerConsumer(customerService);

        app.listen(PORT, () => {
            console.log(`Customer Service running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start service:', error);
        process.exit(1);
    }
}

process.on('SIGTERM', () => {
    disconnectProducer()
        .catch((error: unknown) => console.error('Failed to disconnect producer:', error))
        .finally(() => process.exit(0));
});

bootstrap();
