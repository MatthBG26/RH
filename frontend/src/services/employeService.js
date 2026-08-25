import axios from 'axios';

const API_URL = 'http://localhost:4000/api/employes';

export const employeService = {
  async getAll() {
    const { data } = await axios.get(API_URL);
    return data;
  },

  async getById(id) {
    const { data } = await axios.get(`${API_URL}/${id}`);
    return data;
  },

  async create(employe) {
    const { data } = await axios.post(API_URL, employe);
    return data;
  },

  async update(id, employe) {
    const { data } = await axios.put(`${API_URL}/${id}`, employe);
    return data;
  },

  async remove(id) {
    const { data } = await axios.delete(`${API_URL}/${id}`);
    return data;
  },
};
