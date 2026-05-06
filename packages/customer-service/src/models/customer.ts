export interface Customer {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    creditScore: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateCustomerDto {
    firstName: string;
    lastName: string;
    email: string;
    creditScore: number;
}

export interface UpdateCustomerDto {
    firstName?: string;
    lastName?: string;
    email?: string;
    creditScore?: number;
}
