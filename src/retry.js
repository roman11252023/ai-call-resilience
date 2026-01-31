async function retry(fn, options = { maxRetries: 3, baseDelay: 5000 }) {
  let lastError;
  for (let attempt = 0; attempt <= options.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (!error.isTransient || attempt === options.maxRetries) throw error;
      const delay = options.baseDelay * Math.pow(2, attempt);
      console.log(`Retry ${attempt + 1}/${options.maxRetries}, delay: ${delay}ms`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}
module.exports = retry;
