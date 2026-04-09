// Centralized API configuration
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const API_ROUTES = {
  properties: `${BASE_URL}/api/properties`,
  users: `${BASE_URL}/api/users`,
  settings: `${BASE_URL}/api/settings`,
  auth: {
    login: `${BASE_URL}/api/auth/login`,
    register: `${BASE_URL}/api/auth/register`,
    me: `${BASE_URL}/api/auth/me`,
  },
  stats: {
    overview: `${BASE_URL}/api/stats/overview`,
  },
  reservations: `${BASE_URL}/api/reservations`,
  financials: `${BASE_URL}/api/financials`,
  messages: `${BASE_URL}/api/messages`,
  search: `${BASE_URL}/api/search`,
};

export default BASE_URL;
