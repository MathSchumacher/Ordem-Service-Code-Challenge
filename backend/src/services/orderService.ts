import { OrderState } from '../types/index.js';

// Valid state transitions map
export const STATE_TRANSITIONS: Record<OrderState, OrderState | null> = {
  [OrderState.CREATED]: OrderState.ANALYSIS,
  [OrderState.ANALYSIS]: OrderState.COMPLETED,
  [OrderState.COMPLETED]: null // Terminal state
};

// State display information
export const STATE_INFO: Record<OrderState, { label: string; color: string; order: number }> = {
  [OrderState.CREATED]: { label: 'Created', color: '#3B82F6', order: 1 },
  [OrderState.ANALYSIS]: { label: 'In Analysis', color: '#F59E0B', order: 2 },
  [OrderState.COMPLETED]: { label: 'Completed', color: '#10B981', order: 3 }
};

/**
 * Check if a state transition is valid
 * @param currentState - The current state of the order
 * @param targetState - The state to transition to
 * @returns boolean indicating if the transition is allowed
 */
export const isValidTransition = (
  currentState: OrderState,
  targetState: OrderState
): boolean => {
  return STATE_TRANSITIONS[currentState] === targetState;
};

/**
 * Get the next valid state for an order
 * @param currentState - The current state of the order
 * @returns The next valid state or null if at terminal state
 */
export const getNextState = (currentState: OrderState): OrderState | null => {
  return STATE_TRANSITIONS[currentState];
};

/**
 * Check if an order is in a terminal state
 * @param state - The state to check
 * @returns boolean indicating if no further transitions are possible
 */
export const isTerminalState = (state: OrderState): boolean => {
  return STATE_TRANSITIONS[state] === null;
};

/**
 * Get all valid states in order
 */
export const getOrderedStates = (): OrderState[] => {
  return [OrderState.CREATED, OrderState.ANALYSIS, OrderState.COMPLETED];
};

/**
 * Validate that services meet business requirements
 * @param services - Array of services to validate
 * @returns Object with isValid boolean and optional error message
 */
export const validateServices = (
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
