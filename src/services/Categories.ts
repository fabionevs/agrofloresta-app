import api from "./Api";

const route = "/categories";


const list = () => {
    return api
        .get(route+'/all')
        .then((response: any) => {
            return response.data;
        });
};


export default {
    list,
}