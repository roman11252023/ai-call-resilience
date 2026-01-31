const fs = require('fs');
const path = require('path');

function log(service, error, retryCount = 0, circuitState = 'CLOSED') {
  const entry = {
    timestamp: new Date().toISOString(),
    service,
    error: error.message,
    retryCount,
    circuitState,
    category: error.isTransient ? 'transient' : 'permanent'
  };
  
  const logPath = path.join(__dirname, '../logs/app.log');
  fs.appendFileSync(logPath, JSON.stringify(entry) + '\n');
  console.table(entry);
}

module.exports = log;
