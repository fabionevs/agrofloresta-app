import api from './Api';

const register = (data: any) => {
    // Se "data" for FormData (com arquivo), o axios define o header automaticamente
    return api
        .post('/signup', data, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        })
        .then((response) => response.data);
};

const checkUsername = (params: { username: string }) => {
    // Esperado: { exists: boolean }
    return api
        .get('/check-username', { params })
        .then((response) => response.data);
};

export default {
    register,
    checkUsername,
};