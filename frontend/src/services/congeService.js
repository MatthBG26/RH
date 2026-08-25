import axios from 'axios';

const API_URL = 'http://localhost:4000/api/conges';

export const congeService = {
  async getAll() {
    const { data } = await axios.get(API_URL);
    return data;
  },

  async getTypes() {
    const { data } = await axios.get(`${API_URL}/types`);
    return data;
  },

  async create(demande) {
    const { data } = await axios.post(API_URL, demande);
    return data;
  },

  async valider(id, valide_par) {
    const { data } = await axios.put(`${API_URL}/${id}/valider`, { valide_par });
    return data;
  },

  async refuser(id, valide_par) {
    const { data } = await axios.put(`${API_URL}/${id}/refuser`, { valide_par });
    return data;
  },
};
