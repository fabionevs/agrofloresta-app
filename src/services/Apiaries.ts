import api from "./Api";

export interface CreateApiaryPayload {
  latitude: number;
  longitude: number;
  instagram?: string | null;
  phone?: string | null;
  city: string;
  state: string;
  country: string;
}

export const ApiariesService = {
  async create(payload: CreateApiaryPayload) {
    // Backend retorna o objeto do apiary (conforme Controller)
    const { data } = await api.post("/apiaries", payload);
    return data; // { id, latitude, longitude, instagram, phone, city, state, country, ... }
  },

  async list(params?: { per_page?: number }) {
    const { data } = await api.get("/apiaries", { params });
    return data;
  },

  async get(id: number) {
    const { data } = await api.get(`/apiaries/${id}`);
    return data;
  },

   async getCity(id: string) {
    const { data } = await api.get(`/geocode`, { params: { q: id } });
    return data;
  },
};