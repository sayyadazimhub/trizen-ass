import axios from 'axios';
import fs from 'fs';
import FormData from 'form-data';

async function testUpload() {
  try {
    const api = axios.create({
      baseURL: 'http://localhost:5000/api',
    });

    const loginRes = await api.post('/auth/register', {
      name: 'Test Provider 3',
      email: `test${Date.now()}@example.com`,
      phone: '0987654321',
      password: 'Password123!',
      confirmPassword: 'Password123!'
    });
    
    let token = loginRes.data.data.token;
    
    api.interceptors.request.use((config) => {
      config.headers.Authorization = `Bearer ${token}`;
      return config;
    });

    fs.writeFileSync('dummy.jpg', 'dummy content');
    const formData = new FormData();
    formData.append('documentType', 'GOVERNMENT_ID');
    formData.append('file', fs.createReadStream('dummy.jpg'));
    
    const uploadRes = await api.post('/documents/upload', formData, {
      headers: formData.getHeaders() // using node form-data headers
    });
    
    console.log('Upload res:', uploadRes.data);
  } catch (err) {
    console.error('Upload failed:', err.response?.data || err.message);
  }
}

testUpload();
