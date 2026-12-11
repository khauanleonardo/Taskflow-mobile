import { useAuth } from '../contextos/AuthContext';
import { useTema } from './TemaContext';

// Nome, iniciais, e-mail e foto da pessoa, num lugar só
export default function usePerfil() {
  const { usuario } = useAuth();
  const { prefs, foto } = useTema();
  const nome = prefs.nome.trim() || usuario?.nome || '';
  const partes = nome.split(/\s+/).filter(Boolean);
  const iniciais = partes.length
    ? (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase()
    : '?';
  return {
    nome,
    primeiroNome: partes[0] || 'você',
    iniciais,
    email: usuario?.email || '',
    foto,
  };
}