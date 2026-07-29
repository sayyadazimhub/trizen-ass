import axios from 'axios';
import FormData from 'form-data';

const api = axios.create({
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    if (typeof config.headers.delete === 'function') {
      config.headers.delete('Content-Type');
    } else {
      delete config.headers['Content-Type'];
    }
  }
  return config;
});

const fd = new FormData();
fd.append('test', '123');

const req = api.post('http://localhost:5000/api/test', fd);

req.catch(e => {
  console.log('Headers sent:', e.config?.headers);
});
