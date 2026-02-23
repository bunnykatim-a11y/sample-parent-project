const axios = require('axios');

const API_Base = 'http://localhost:5000';

const runVerification = async () => {
    console.log('--- Starting Backend Verification ---');

    // 0. Check Server Health (if root exists, otherwise try /api/activity/all directly)
    try {
        console.log(`Checking ${API_Base}...`);
        // Just try to connect
    } catch (e) {
        console.log('Server might be down.');
    }

    const API_URL = `${API_Base}/api/activity`;

    // 1. Test POST /complete
    const mockActivity = {
        childId: '60d5ecb8b5c9c62b3c7c4b5e', // Valid MongoID hex
        childName: 'Test Child',
        gameName: 'Debug Game',
        gameType: 'Logic',
        category: 'Education',
        duration: 120,
        score: 100,
        level: '1',
        timestamp: new Date().toISOString()
    };

    try {
        console.log(`1. Testing POST ${API_URL}/complete...`);
        const postRes = await axios.post(`${API_URL}/complete`, mockActivity);
        if (postRes.status === 201) {
            console.log('✅ POST Success:', postRes.data.log.title);
        } else {
            console.error('❌ POST Failed Status:', postRes.status);
        }
    } catch (err) {
        console.error('❌ POST Error:', err.message);
        if (err.response) {
            console.error('Response Status:', err.response.status);
            console.error('Response Data:', err.response.data);
        }
    }

    // 2. Test GET /all
    try {
        console.log(`\n2. Testing GET ${API_URL}/all...`);
        const getRes = await axios.get(`${API_URL}/all`);
        if (getRes.status === 200) {
            console.log(`✅ GET Success: Retrieved ${getRes.data.length} activities`);
            console.log('First activity:', getRes.data[0]);
        }
    } catch (err) {
        console.error('❌ GET Error:', err.message);
        if (err.response) {
            console.error('Response Status:', err.response.status);
        }
    }
};

runVerification();
