import axios from 'axios';

const API_URL = 'http://localhost:4000/api/paie';

export const paieService = {
  async getAll() {
    const { data } = await axios.get(API_URL);
    return data;
  },

  async getByEmploye(employeId) {
    const { data } = await axios.get(`${API_URL}/employe/${employeId}`);
    return data;
  },

  async create(bulletin) {
    const { data } = await axios.post(API_URL, bulletin);
    return data;
  },

  async valider(id) {
    const { data } = await axios.put(`${API_URL}/${id}/valider`);
    return data;
  },
};
