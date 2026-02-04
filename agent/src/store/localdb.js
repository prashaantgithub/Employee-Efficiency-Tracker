const Store = require('electron-store');

const schema = {
    unsynced: {
        type: 'array',
        default: []
    },
    userProfile: {
        type: 'object',
        default: {}
    },
    settings: {
        type: 'object',
        default: {}
    }
};

const store = new Store({ schema });

function saveActivity(activity) {
    const list = store.get('unsynced');
    list.push(activity);
    store.set('unsynced', list);
}

function getUnsynced() {
    return store.get('unsynced');
}

function clearUnsynced() {
    store.set('unsynced', []);
}

function saveUserProfile(profile) {
    store.set('userProfile', profile);
}

function getUserProfile() {
    return store.get('userProfile');
}

function clearUserProfile() {
    store.set('userProfile', {});
    store.set('settings', {});
}

function saveSettings(settings) {
    store.set('settings', settings);
}

function getSettings() {
    return store.get('settings');
}

module.exports = {
    saveActivity,
    getUnsynced,
    clearUnsynced,
    saveUserProfile,
    getUserProfile,
    clearUserProfile,
    saveSettings,
    getSettings
};