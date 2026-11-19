
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://6afa8f21730c1d152f324503.mockapi.io/',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
