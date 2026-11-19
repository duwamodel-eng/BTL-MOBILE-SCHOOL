
import axios from 'axios';

const userApi = axios.create({
  baseURL: 'https://6ad3769a59dd78397bbbbebf.mockapi.io',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

export default userApi;
