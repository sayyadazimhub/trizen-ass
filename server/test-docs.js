import axios from 'axios';

async function testDocs() {
  try {
    const api = axios.create({ baseURL: 'http://localhost:5000/api' });

    // Use the login from before to get a token
    const loginRes = await api.post('/auth/login', {
      email: 'test1785227586820@example.com', // from test-axios-2.js logs
      password: 'Password123!'
    });
    
    let token = loginRes.data.data.token;
    
    const docsRes = await api.get('/documents', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log(JSON.stringify(docsRes.data, null, 2));
  } catch (err) {
    console.error('Failed:', err.response?.data || err.message);
  }
}

testDocs();
