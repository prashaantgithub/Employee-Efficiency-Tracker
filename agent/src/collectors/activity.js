const activeWin = require('active-win');

async function getCurrentActivity() {
  try {
    const result = await activeWin();
    if (!result) {
      return {
        type: 'unknown',
        name: 'Unknown',
        category: 'Unknown'
      };
    }

    let category = 'Work'; // Default

    const title = (result.title || "").toLowerCase();
    const owner = (result.owner?.name || "").toLowerCase();
    const url = (result.url || "").toLowerCase();

    // Basic Classification Logic
    if (owner.includes('chrome') || owner.includes('firefox') || owner.includes('edge')) {
      if (url.includes('youtube') || url.includes('netflix') || title.includes('facebook')) {
        category = 'Entertainment';
      } else if (url.includes('jira') || url.includes('github') || url.includes('docs') || url.includes('aws')) {
        category = 'Work';
      } else {
        category = 'Browsing';
      }
    } else if (owner.includes('code') || owner.includes('studio') || owner.includes('terminal')) {
      category = 'Work'; // Coding
    } else if (owner.includes('slack') || owner.includes('teams') || owner.includes('zoom')) {
      category = 'Communication';
    } else if (owner.includes('spotify') || owner.includes('music')) {
      category = 'Entertainment';
    }

    return {
      type: 'app',
      name: result.owner?.name || 'Unknown',
      title: result.title, // store title too for better debugging
      category: category,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    // Permission errors or system lock
    return {
      type: 'system',
      name: 'System',
      category: 'System',
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = { getCurrentActivity };