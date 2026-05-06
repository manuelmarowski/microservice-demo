import { Router, Request, Response } from 'express';
import { CustomerService } from '../services/customer.service';
import { CreateCustomerDto, UpdateCustomerDto } from '../models/customer';

const router = Router();

export function createCustomerRouter(customerService: CustomerService): Router {
    router.post('/', async (req: Request, res: Response) => {
        try {
            const dto: CreateCustomerDto = req.body;

            if (!dto.firstName || !dto.lastName || !dto.email || dto.creditScore === undefined) {
                return res.status(400).json({ error: 'Missing required fields' });
            }

            if (dto.creditScore < 0 || dto.creditScore > 1000) {
                return res.status(400).json({ error: 'Credit score must be between 0 and 1000' });
            }

            const customer = await customerService.createCustomer(dto);
            res.status(201).json(customer);
        } catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    });

    router.get('/', async (_req: Request, res: Response) => {
        const customers = await customerService.getAllCustomers();
        res.json(customers);
    });

    router.get('/:id', async (req: Request, res: Response) => {
        const customer = await customerService.getCustomer(req.params.id);

        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }

        res.json(customer);
    });

    router.patch('/:id', async (req: Request, res: Response) => {
        try {
            const dto: UpdateCustomerDto = req.body;
            const customer = await customerService.updateCustomer(req.params.id, dto);

            if (!customer) {
                return res.status(404).json({ error: 'Customer not found' });
            }

            res.json(customer);
        } catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    });

    router.delete('/:id', async (req: Request, res: Response) => {
        const deleted = await customerService.deleteCustomer(req.params.id);

        if (!deleted) {
            return res.status(404).json({ error: 'Customer not found' });
        }

        res.status(204).send();
    });


    router.post('/:id/check', async (req: Request, res: Response) => {
        try {
            const exists = await customerService.checkExistence(req.params.id, req.body.correlationId);
            res.status(201).json({ exists });
        } catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    });

    return router;
}