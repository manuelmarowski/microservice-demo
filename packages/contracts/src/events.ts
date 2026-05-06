/**
 * Shared Event Contracts
 * Diese Datei definiert die Schemas für alle Events im System.
 * Beide Services müssen diese Contracts einhalten.
 */

// ============================================================
// TOPICS
// ============================================================

export const TOPICS = {
    CUSTOMER_EVENTS: 'customer.events',
    PAWN_LOAN_EVENTS: 'pawn-loan.events',
} as const;

// ============================================================
// CUSTOMER EVENTS (Publiziert vom Customer Service)
// ============================================================

export interface CustomerCreatedEvent {
    eventType: 'CUSTOMER_CREATED';
    eventId: string;
    timestamp: string; // ISO 8601
    payload: {
        customerId: string;
        firstName: string;
        lastName: string;
        email: string;
        creditScore: number; // 0-1000
    };
}

export interface CustomerUpdatedEvent {
    eventType: 'CUSTOMER_UPDATED';
    eventId: string;
    timestamp: string;
    payload: {
        customerId: string;
        changes: {
            firstName?: string;
            lastName?: string;
            email?: string;
            creditScore?: number;
        };
    };
}

export interface CustomerDeletedEvent {
    eventType: 'CUSTOMER_DELETED';
    eventId: string;
    timestamp: string;
    payload: {
        customerId: string;
    };
}


export interface CustomerExistenceRequestEvent {
    eventType: 'CUSTOMER_EXISTENCE_REQUESTED';
    eventId: string;
    timestamp: string;
    payload: {
        correlationId: string;
        customerId: string;
        requestedBy: string;
        requestedAt: string; // ISO 8601
    };
}

export interface CustomerExistenceCheckedEvent {
    eventType: 'CUSTOMER_EXISTENCE_CHECKED';
    eventId: string;
    timestamp: string;
    payload: {
        correlationId: string;
        customerId: string;
        creditScore?: number;
        exists: boolean;
        checkedAt: string; // ISO 8601
    };
}

export type CustomerEvent =
    | CustomerCreatedEvent
    | CustomerUpdatedEvent
    | CustomerDeletedEvent
    | CustomerExistenceRequestEvent
    | CustomerExistenceCheckedEvent;



type LoanRequestStatus =
    | "PENDING_CUSTOMER_VERIFICATION"
    | "APPROVED"
    | "REJECTED_CUSTOMER_NOT_FOUND"
    | "REJECTED_CUSTOMER_VERIFICATION_TIMEOUT";













// ============================================================
// PAWN LOAN EVENTS (Zu implementieren vom Kandidaten)
// ============================================================

export interface PawnLoanCreatedEvent {
    eventType: 'PAWN_LOAN_CREATED';
    eventId: string;
    timestamp: string;
    payload: {
        loanId: string;
        customerId: string;
        itemDescription: string;
        estimatedValue: number;
        loanAmount: number;
        interestRate: number;
        dueDate: string; // ISO 8601
        status: 'ACTIVE';
    };
}

export interface PawnLoanRedeemedEvent {
    eventType: 'PAWN_LOAN_REDEEMED';
    eventId: string;
    timestamp: string;
    payload: {
        loanId: string;
        customerId: string;
        redeemedAt: string;
        totalPaid: number;
    };
}

export interface PawnLoanDefaultedEvent {
    eventType: 'PAWN_LOAN_DEFAULTED';
    eventId: string;
    timestamp: string;
    payload: {
        loanId: string;
        customerId: string;
        defaultedAt: string;
    };
}

export type PawnLoanEvent =
    | PawnLoanCreatedEvent
    | PawnLoanRedeemedEvent
    | PawnLoanDefaultedEvent;

// ============================================================
// BUSINESS RULES
// ============================================================

/**
 * Geschäftsregeln für Pfandkredite:
 * 
 * 1. Kreditbetrag = 60% des geschätzten Wertes
 * 2. Zinssatz basiert auf Credit Score:
 *    - Score >= 800: 5%
 *    - Score >= 600: 10%
 *    - Score >= 400: 15%
 *    - Score < 400:  20%
 * 3. Laufzeit: 30 Tage ab Erstellung
 * 4. Nur Kunden mit bekanntem Credit Score können Kredite aufnehmen
 */
export const BUSINESS_RULES = {
    LOAN_TO_VALUE_RATIO: 0.6,
    INTEREST_RATES: {
        EXCELLENT: { minScore: 800, rate: 0.05 },
        GOOD: { minScore: 600, rate: 0.10 },
        FAIR: { minScore: 400, rate: 0.15 },
        POOR: { minScore: 0, rate: 0.20 },
    },
    LOAN_DURATION_DAYS: 30,
} as const;
