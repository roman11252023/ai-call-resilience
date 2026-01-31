const circuits = new Map();

class CircuitBreaker {
  constructor(threshold = 3, timeout = 30000) {
    this.failureThreshold = threshold;
    this.timeout = timeout;
    this.failureCount = 0;
    this.state = 'CLOSED';
    this.lastFailure = 0;
  }

  async execute(service, fn) {
    let cb = circuits.get(service);
    if (!cb) {
      cb = new CircuitBreaker();
      circuits.set(service, cb);
    }

    if (cb.state === 'OPEN') {
      const timePassed = Date.now() - cb.lastFailure;
      if (timePassed > cb.timeout) {
        cb.state = 'HALF_OPEN';
        cb.failureCount = 0;
      } else {
        throw new Error(`Circuit OPEN for ${service}`);
      }
    }

    try {
      const result = await fn();
      cb.onSuccess();
      return result;
    } catch (error) {
      cb.onFailure();
      throw error;
    }
  }

  onSuccess() {
    this.failureCount = 0;
    this.state = 'CLOSED';
  }

  onFailure() {
    this.failureCount++;
    this.lastFailure = Date.now();
    if (this.failureCount >= this.failureThreshold) {
      this.state = 'OPEN';
      console.log(`🔌 Circuit OPEN for ${this.failureThreshold} failures`);
    }
  }
}

module.exports = CircuitBreaker;
