import api from "./Api";

const route = "/post";
const uploadRoute = "/files";

const upload = async (file: any) => {
    const formData = new FormData();
    formData.append("file", file);
    return api
        .post(uploadRoute, formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        })
        .then((response: any) => {
            return {
                success: response.data.success,
                token: response.data.token,
                format: response.data.format
            };
        });
}

const create = (data: any) => {
    return api
        .post("/post", data)
        .then((response) => {
            return response.data;
        });
};


const show = (id: any) => {
    return api
        .get("/post/" + id)
        .then((response) => {
            return response.data;
        });
};

const like = (id: any) => {
    return api
        .post("/like/post/" + id)
        .then((response) => {
            return response.data;
        });
};

const search = (params: { term: string, categories: string[], mode: string, lat: string, lng: string, radius_km: string }) => {
    return api.get('/post', {
        params: {
            q: params.term,
            categories: params.categories,
            mode: params.mode ?? 'recent',
            lat: params.lat,
            lng: params.lng,
            radius_km: params.radius_km
        }
    }).then((response) => {
        return response.data;
    });;
};

const searchLastFivePostsByCategories = (params?: { category?: number }) => {
    return api.get('/post/search/categories', {
        params: {
            category: params?.category ?? null // se não existir, envia null
        }
    }).then((response) => {
        return response.data;
    });;
};

const listMy = (params?: { category?: number }) => {
    return api.get('/me/posts', { params }).then((response) => {
        return response.data;
    });;
};

const remove = (id: number) => {
    return api.delete(`/posts/${id}`).then((response) => {
        return response.data;
    });;
};


export default {
    create,
    search,
    upload,
    show,
    like,
    searchLastFivePostsByCategories,
    listMy,
    remove
};