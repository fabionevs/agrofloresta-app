/* eslint-disable import/first */
import axios from "axios";
import auth from "./Auth";
import Auth from "./Auth";
const configValue: string = (import.meta.env.VITE_REACT_APP_API_URL as string);
const apiService = axios.create({
    baseURL: configValue,
});
apiService.interceptors.request.use(async config => {
    config.headers = {
        Accept: 'application/json',
        ContentType: 'application/json',
    };
    const token = await auth.getToken();
    if (token) {
        config.headers = {
            Accept: 'application/json',
            ContentType: 'application/json',
            Authorization: `Bearer ${token.token}`,
        };
    }
    return config;
});

apiService.interceptors.response.use(res => res,async err => {
    const token = auth.getToken();
    const statusCode = err.response.status;
    const code = err.response?.data?.code;

    // 1) Conta não verificada -> manda para verify
    // trate tanto 401/403 quanto outros casos, mas cheque o code para não confundir
    if (code === "email_unverified") {
      // opcional: guardar para voltar depois da verificação
      window.location.href = "/verify-email?email=" + err.response?.data?.email;
    }
    if (statusCode === 401 || token === null) {
        await Auth.logout()
        window.location.href = '/login'
    }
});




export default apiService;