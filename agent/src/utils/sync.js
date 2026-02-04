const axios = require('axios');
const { API_URL } = require('../config');
const { getUnsynced, clearUnsynced, getUserProfile } = require('../store/localdb');

async function syncTelemetry() {
    const unsynced = getUnsynced();
    if (unsynced.length === 0) return;

    const user = getUserProfile();
    if (!user || !user.token) {
        // Cannot sync if not logged in
        return;
    }

    try {
        // Send in batch
        const response = await axios.post(`${API_URL}/telemetry/ingest`, {
            activities: unsynced
        }, {
            headers: {
                Authorization: `Bearer ${user.token}`
            }
        });

        if (response.status === 200) {
            clearUnsynced(unsynced.length);
        }
    } catch (error) {
        // Keep data locally if offline or server error
        // console.error("Sync failed, data retained locally");
    }
}

module.exports = { syncTelemetry };