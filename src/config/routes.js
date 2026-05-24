export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const API = {
  // auth
  login: `${API_BASE_URL}/login`,
  logout: `${API_BASE_URL}/logout`,

};