import api from "./Api";

const route = "/post";
const uploadRoute = "/files";

const create = (data: any) => {
    return api
        .post("/comments", data)
        .then((response) => {
            return response.data;
        });
};


const like = (id: any) => {
    return api
        .post("/like/comment/"+id)
        .then((response) => {
            return response.data;
        });
};

const list = (id: any, page: number) => {
    return api
        .get(`/post/${id}/comments`, {
            params: {
                page: page
            }
        })
        .then((response) => response.data);
};


export default {
    create,
    like,
    list
};