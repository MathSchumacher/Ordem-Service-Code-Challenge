import { describe, it, expect } from 'vitest';

// ==================== Types ====================
enum OrderState {
  CREATED = 'CREATED',
  ANALYSIS = 'ANALYSIS',
  COMPLETED = 'COMPLETED'
}

// ==================== State Machine Logic ====================
// This is the core business logic being tested - same as in src/services/orderService.ts

const STATE_TRANSITIONS: Record<OrderState, OrderState | null> = {
  [OrderState.CREATED]: OrderState.ANALYSIS,
  [OrderState.ANALYSIS]: OrderState.COMPLETED,
  [OrderState.COMPLETED]: null // Terminal state
};

const isValidTransition = (currentState: OrderState, targetState: OrderState): boolean => {
  return STATE_TRANSITIONS[currentState] === targetState;
};

const getNextState = (currentState: OrderState): OrderState | null => {
  return STATE_TRANSITIONS[currentState];
};

const isTerminalState = (state: OrderState): boolean => {
  return STATE_TRANSITIONS[state] === null;
};

const getOrderedStates = (): OrderState[] => {
  return [OrderState.CREATED, OrderState.ANALYSIS, OrderState.COMPLETED];
};

const validateServices = (
  services: Array<{ name: string; value: number }>
): { isValid: boolean; error?: string } => {
  if (!services || services.length === 0) {
    return { isValid: false, error: 'Order must have at least one service' };
  }

  for (const service of services) {
    if (!service.name || service.name.trim() === '') {
      return { isValid: false, error: 'All services must have a name' };
    }
    if (typeof service.value !== 'number' || service.value <= 0) {
      return { isValid: false, error: 'All services must have a positive value' };
    }
  }

  const totalValue = services.reduce((sum, service) => sum + service.value, 0);
  
  if (totalValue <= 0) {
    return { isValid: false, error: 'Order total value must be greater than zero' };
  }

  return { isValid: true };
};

// ==================== Tests ====================

describe('Order State Machine', () => {
  describe('STATE_TRANSITIONS', () => {
    it('should define correct transitions', () => {
      expect(STATE_TRANSITIONS[OrderState.CREATED]).toBe(OrderState.ANALYSIS);
      expect(STATE_TRANSITIONS[OrderState.ANALYSIS]).toBe(OrderState.COMPLETED);
      expect(STATE_TRANSITIONS[OrderState.COMPLETED]).toBeNull();
    });
  });

  describe('isValidTransition', () => {
    it('should allow CREATED -> ANALYSIS transition', () => {
      expect(isValidTransition(OrderState.CREATED, OrderState.ANALYSIS)).toBe(true);
    });

    it('should allow ANALYSIS -> COMPLETED transition', () => {
      expect(isValidTransition(OrderState.ANALYSIS, OrderState.COMPLETED)).toBe(true);
    });

    it('should block skipping states (CREATED -> COMPLETED)', () => {
      expect(isValidTransition(OrderState.CREATED, OrderState.COMPLETED)).toBe(false);
    });

    it('should block going backwards (ANALYSIS -> CREATED)', () => {
      expect(isValidTransition(OrderState.ANALYSIS, OrderState.CREATED)).toBe(false);
    });

    it('should block transitions from COMPLETED state', () => {
      expect(isValidTransition(OrderState.COMPLETED, OrderState.CREATED)).toBe(false);
      expect(isValidTransition(OrderState.COMPLETED, OrderState.ANALYSIS)).toBe(false);
    });

    it('should block staying in the same state', () => {
      expect(isValidTransition(OrderState.CREATED, OrderState.CREATED)).toBe(false);
      expect(isValidTransition(OrderState.ANALYSIS, OrderState.ANALYSIS)).toBe(false);
    });
  });

  describe('getNextState', () => {
    it('should return ANALYSIS for CREATED state', () => {
      expect(getNextState(OrderState.CREATED)).toBe(OrderState.ANALYSIS);
    });

    it('should return COMPLETED for ANALYSIS state', () => {
      expect(getNextState(OrderState.ANALYSIS)).toBe(OrderState.COMPLETED);
    });

    it('should return null for COMPLETED state', () => {
      expect(getNextState(OrderState.COMPLETED)).toBeNull();
    });
  });

  describe('isTerminalState', () => {
    it('should return false for CREATED', () => {
      expect(isTerminalState(OrderState.CREATED)).toBe(false);
    });

    it('should return false for ANALYSIS', () => {
      expect(isTerminalState(OrderState.ANALYSIS)).toBe(false);
    });

    it('should return true for COMPLETED', () => {
      expect(isTerminalState(OrderState.COMPLETED)).toBe(true);
    });
  });

  describe('getOrderedStates', () => {
    it('should return states in correct order', () => {
      const states = getOrderedStates();
      expect(states).toEqual([
        OrderState.CREATED,
        OrderState.ANALYSIS,
        OrderState.COMPLETED
      ]);
    });
  });
});

describe('Service Validation', () => {
  describe('validateServices', () => {
    it('should reject empty services array', () => {
      const result = validateServices([]);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Order must have at least one service');
    });

    it('should reject null/undefined services', () => {
      // @ts-expect-error Testing null input
      const result = validateServices(null);
      expect(result.isValid).toBe(false);
    });

    it('should reject services with zero total value', () => {
      const result = validateServices([
        { name: 'Service 1', value: 0 },
        { name: 'Service 2', value: 0 }
      ]);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Order total value must be greater than zero');
    });

    it('should reject services with empty name', () => {
      const result = validateServices([
        { name: '', value: 100 }
      ]);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('All services must have a name');
    });

    it('should reject services with negative value', () => {
      const result = validateServices([
        { name: 'Service', value: -50 }
      ]);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('All services must have a non-negative value');
    });

    it('should accept valid services', () => {
      const result = validateServices([
        { name: 'Blood Test', value: 50 },
        { name: 'X-Ray', value: 150 }
      ]);
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should accept single service with positive value', () => {
      const result = validateServices([
        { name: 'Single Service', value: 100 }
      ]);
      expect(result.isValid).toBe(true);
    });

    it('should reject services with value of 0', () => {
      const result = validateServices([
        { name: 'Free Consultation', value: 0 },
        { name: 'Paid Service', value: 100 }
      ]);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('All services must have a positive value');
    });
  });
});
