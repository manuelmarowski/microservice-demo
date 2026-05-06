import { v4 as uuidv4 } from 'uuid';
import { Customer, CreateCustomerDto, UpdateCustomerDto } from '../models/customer';
import { publishCustomerEvent } from '../kafka/producer';
import { CustomerCreatedEvent, CustomerUpdatedEvent, CustomerDeletedEvent, CustomerExistenceCheckedEvent } from '@project/contracts';

// In-Memory Store (für Interview-Zwecke)
const customers = new Map<string, Customer>();

export class CustomerService {
    async createCustomer(dto: CreateCustomerDto): Promise<Customer> {
        const customer: Customer = {
            id: uuidv4(),
            ...dto,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        customers.set(customer.id, customer);

        const event: CustomerCreatedEvent = {
            eventType: 'CUSTOMER_CREATED',
            eventId: uuidv4(),
            timestamp: new Date().toISOString(),
            payload: {
                customerId: customer.id,
                firstName: customer.firstName,
                lastName: customer.lastName,
                email: customer.email,
                creditScore: customer.creditScore,
            },
        };

        await publishCustomerEvent(event);

        return customer;
    }

    async getCustomer(id: string): Promise<Customer | undefined> {
        return customers.get(id);
    }

    async getAllCustomers(): Promise<Customer[]> {
        return Array.from(customers.values());
    }

    async updateCustomer(id: string, dto: UpdateCustomerDto): Promise<Customer | undefined> {
        const customer = customers.get(id);
        if (!customer) return undefined;

        const updatedCustomer: Customer = {
            ...customer,
            ...dto,
            updatedAt: new Date(),
        };

        customers.set(id, updatedCustomer);

        const event: CustomerUpdatedEvent = {
            eventType: 'CUSTOMER_UPDATED',
            eventId: uuidv4(),
            timestamp: new Date().toISOString(),
            payload: {
                customerId: id,
                changes: dto,
            },
        };

        await publishCustomerEvent(event);

        return updatedCustomer;
    }

    async deleteCustomer(id: string): Promise<boolean> {
        const existed = customers.delete(id);

        if (existed) {
            const event: CustomerDeletedEvent = {
                eventType: 'CUSTOMER_DELETED',
                eventId: uuidv4(),
                timestamp: new Date().toISOString(),
                payload: { customerId: id },
            };

            await publishCustomerEvent(event);
        }

        return existed;
    }

    async checkExistence(customerId: string, correlationId: string): Promise<boolean> {
        const customer = customers.get(customerId);
        const exists = !!customer;

        const event: CustomerExistenceCheckedEvent = {
            eventType: 'CUSTOMER_EXISTENCE_CHECKED',
            eventId: uuidv4(),
            timestamp: new Date().toISOString(),
            payload: {
                correlationId,
                customerId,
                exists,
                creditScore: customer?.creditScore,
                checkedAt: new Date().toISOString(),
            },
        };

        await publishCustomerEvent(event);

        return exists;
    }
}
