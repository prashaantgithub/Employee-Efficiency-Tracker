const { powerMonitor } = require('electron');

// Uses Electron's native powerMonitor to check idle time
function getIdleTime() {
  try {
    return powerMonitor.getSystemIdleTime(); // Returns idle time in seconds
  } catch (error) {
    console.error('Idle detection failed:', error);
    return 0;
  }
}

module.exports = { getIdleTime };