
import { CircuitBreaker } from '../lib/circuitBreaker';

export const externalServicesBreakers = {
  gmail: new CircuitBreaker(5, 60000),
  stripe: new CircuitBreaker(3, 30000),
  increase: new CircuitBreaker(3, 30000),
  fireblocks: new CircuitBreaker(3, 30000)
};

export function getResilienceStatus() {
  return Object.entries(externalServicesBreakers).map(([name, breaker]) => ({
    service: name,
    ...breaker.getStatus()
  }));
}
