const { app, BrowserWindow, ipcMain, Tray, Menu } = require('electron');
const path = require('path');
const { getCurrentActivity } = require('./collectors/activity');
const { getIdleTime } = require('./collectors/idle');
const { saveActivity, saveUserProfile, getUserProfile, clearUserProfile, saveSettings, getSettings } = require('./store/localdb');
const { syncTelemetry } = require('./utils/sync');
const { IDLE_THRESHOLD_SECONDS, HEARTBEAT_INTERVAL_MS, SYNC_INTERVAL_MS } = require('./config');
const axios = require('axios');
const { API_URL } = require('./config');

let mainWindow;
let tray = null;
let monitoringInterval = null;
let syncInterval = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: 500,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    },
    resizable: false,
    show: false
  });

  mainWindow.loadFile(path.join(__dirname, 'login.html'));
  mainWindow.setMenu(null);

  mainWindow.on('close', (e) => {
    if (!app.isQuitting) {
      e.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  const contextMenu = Menu.buildFromTemplate([
    { label: 'EET Agent - Monitoring', enabled: false },
    { type: 'separator' },
    { label: 'Logout', click: () => {
      clearUserProfile();
      stopMonitoring();
      mainWindow.webContents.send('logout-event');
      mainWindow.show();
    }},
    { label: 'Quit', enabled: false }
  ]);
}

async function startMonitoring() {
  if (monitoringInterval) clearInterval(monitoringInterval);
  if (syncInterval) clearInterval(syncInterval);

  try {
    const userProfile = getUserProfile();
    const token = userProfile?.access_token;
    const res = await axios.get(`${API_URL}/employee/settings`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    saveSettings(res.data);
    
    monitoringInterval = setInterval(monitoringLoop, HEARTBEAT_INTERVAL_MS);
    syncInterval = setInterval(syncTelemetry, SYNC_INTERVAL_MS);
    return true;
  } catch(e) {
    console.error("Failed to fetch settings, stopping monitoring.");
    stopMonitoring();
    return false;
  }
}

function stopMonitoring() {
  if (monitoringInterval) clearInterval(monitoringInterval);
  if (syncInterval) clearInterval(syncInterval);
  monitoringInterval = null;
  syncInterval = null;
}

ipcMain.handle('login', async (event, creds) => {
    try {
        const res = await axios.post(`${API_URL}/auth/login`, creds);
        const { access_token, user } = res.data;

        if (user && user.role === 'COMPANY_ADMIN') {
            return { success: false, error: 'Admin login not allowed in agent.' };
        }

        if (access_token) {
            saveUserProfile(res.data);
            const monitoringStarted = await startMonitoring();
            if (monitoringStarted) {
                mainWindow.hide();
                return { success: true };
            } else {
                return { success: false, error: 'Could not fetch employee settings.' };
            }
        }
        return { success: false, error: 'Invalid response from server' };
    } catch (e) {
        return { success: false, error: e.response?.data?.detail || 'Login failed' };
    }
});

async function monitoringLoop() {
  const idleSeconds = getIdleTime();
  const settings = getSettings();
  const now = new Date();
  
  if (!settings || !settings.working_days) return;

  const currentTime = now.toTimeString().slice(0, 5);
  const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' });

  if (!settings.working_days.includes(currentDay) || currentTime < settings.shift_start_time || currentTime > settings.shift_end_time) {
    return;
  }

  let currentActivity = await getCurrentActivity();
  
  const isLunchTime = currentTime >= settings.lunch_start_time && currentTime <= settings.lunch_end_time;
  if (idleSeconds > IDLE_THRESHOLD_SECONDS) {
      currentActivity.category = isLunchTime ? 'Lunch' : 'Idle';
      currentActivity.name = isLunchTime ? 'Lunch Break' : 'Idle';
  }

  currentActivity.duration_seconds = HEARTBEAT_INTERVAL_MS / 1000;
  
  saveActivity(currentActivity);
}

app.whenReady().then(() => {
  createWindow();
  createTray();

  const user = getUserProfile();
  if (user && user.access_token) {
    startMonitoring();
  } else {
    mainWindow.show();
  }
  
  app.isQuitting = false;
});

app.on('before-quit', (e) => {
    // e.preventDefault();
});