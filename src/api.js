import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 10000,
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function mensagensDeErro(erro) {
  const dados = erro.response?.data?.erro;
  if (!dados) {
    return ['Não foi possível conectar à API.'];
  }
  if (dados.detalhes) return dados.detalhes;
  return [dados.mensagem];
}

export default api;