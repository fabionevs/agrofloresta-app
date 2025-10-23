import { Preferences } from '@capacitor/preferences';
import api from './Api';

const login = async (data: any) => {
  const response = await api.post("/login", data);
  if (response.data.success) {
    return response.data;
  }
};

const checkAppVersion = async () => {
  const response = await api.get("/check-version");
  return response.data;
};


const socialLogin = async (data: any) => {
  const response = await api.post("/login/social", data);
  if (response.data.success) {
    await Preferences.set({
      key: 'user',
      value: JSON.stringify(response.data),
    });
    return response.data;
  }
};

const logout = async () => {
  await Preferences.remove({ key: 'user' });
  return true;
};

const getToken = async () => {
  const { value } = await Preferences.get({ key: 'user' });
  if (value && value !== 'undefined') {
    return JSON.parse(value);
  }
  return null;
};

const register = async (data: any) => {
  const response = await api.post("/signup", data);
  if (response.data.token) {
    await Preferences.set({
      key: 'user',
      value: JSON.stringify(response.data),
    });
  }
  return response.data;
};

const callApiUrl = async (url: string, body: any) => {
  const response = await api.get(url, {
    params: body
  });
  return response;
};

export default {
  login,
  logout,
  getToken,
  callApiUrl,
  register,
  socialLogin,
  checkAppVersion
};
