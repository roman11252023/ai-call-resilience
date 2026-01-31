class TransientError extends Error {
  constructor(message) { 
    super(message); 
    this.isTransient = true; 
  }
}
class PermanentError extends Error {
  constructor(message) { 
    super(message); 
    this.isPermanent = true; 
  }
}
module.exports = { TransientError, PermanentError };
