import axios from 'axios';

export const mainUrl = import.meta.env.VITE_MAIN_URL || "https://live.avertisystems.com";
export const crmUrl = "https://crm.avertisystems.com/api";

export const allowedRoles = ['LIFE_NAVIGATOR', 'ADVISOR', 'DOCTOR', 'DOC_MEMBER'];

export const configData = {
  app_mode: import.meta.env.MODE,
  apiUrl: import.meta.env.VITE_BASE_URL,
  socketUrl: import.meta.env.VITE_SOCKET_URL || "https://api.avertisystems.com:5000",
  main_Url: mainUrl,
  crm_Url: crmUrl,
  dialerUrl: "https://dialer.avertisystems.com",
  REACT_APP_API_URL: "https://api.openweathermap.org/data/2.5",
  REACT_APP_API_KEY: "f56f24967aaf51182d1d4df628297c6d",
  iceServers: [
    {
      urls: "stun:stun.l.google.com:19302",
    },
    {
      username: "efK3IP6JC3EX3GIAKL",
      credential: "wSEIFe8hQB0tBc1s",
      url: "turn:relay1.expressturn.com:3478?transport=udp",
      urls: "turn:relay1.expressturn.com:3478?transport=udp",
    },
    {
      username: "efK3IP6JC3EX3GIAKL",
      credential: "wSEIFe8hQB0tBc1s",
      url: "turn:relay1.expressturn.com:3478?transport=tcp",
      urls: "turn:relay1.expressturn.com:3478?transport=tcp",
    },
    {
      username:
        "dc2d2894d5a9023620c467b0e71cfa6a35457e6679785ed6ae9856fe5bdfa269",
      credential: "tE2DajzSJwnsSbc123",
      url: "turn:global.turn.twilio.com:3478?transport=udp",
      urls: "turn:global.turn.twilio.com:3478?transport=udp",
    },
    {
      username:
        "dc2d2894d5a9023620c467b0e71cfa6a35457e6679785ed6ae9856fe5bdfa269",
      credential: "tE2DajzSJwnsSbc123",
      url: "turn:global.turn.twilio.com:3478?transport=tcp",
      urls: "turn:global.turn.twilio.com:3478?transport=tcp",
    },
    {
      username:
        "dc2d2894d5a9023620c467b0e71cfa6a35457e6679785ed6ae9856fe5bdfa269",
      credential: "tE2DajzSJwnsSbc123",
      url: "turn:global.turn.twilio.com:443?transport=tcp",
      urls: "turn:global.turn.twilio.com:443?transport=tcp",
    },
  ],
  vaultID: "s653d9e21d73490abe85b76fb7eda9dd",
  vaultURL: "https://ebfc9bee4242.vault.skyflowapis.com",
};

const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor to add the auth token to headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('AUTH_TOKEN');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token expired or invalid
      const token = localStorage.getItem('AUTH_TOKEN');

      localStorage.removeItem('AUTH_TOKEN');
      localStorage.removeItem('userDetail');
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('authToken'); // Clear old potential key
      localStorage.removeItem('user');      // Clear old potential key

      // Only redirect/reload if there was a token (signifying a legitimate session expiry)
      // and if we are not already on the login page.
      if (token && window.location.pathname !== '/') {
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
