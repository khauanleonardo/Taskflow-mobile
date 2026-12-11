export const DESTAQUES = [
  { id: 'roxo', nome: 'Roxo', a1: '#8B5CF6', a2: '#6366F1', claro: '#A78BFA', escuro: '#6D28D9' },
  { id: 'azul', nome: 'Azul', a1: '#3B82F6', a2: '#06B6D4', claro: '#60A5FA', escuro: '#1D4ED8' },
  { id: 'verde', nome: 'Verde', a1: '#10B981', a2: '#14B8A6', claro: '#34D399', escuro: '#047857' },
  { id: 'rosa', nome: 'Rosa', a1: '#EC4899', a2: '#8B5CF6', claro: '#F472B6', escuro: '#BE185D' },
  { id: 'laranja', nome: 'Laranja', a1: '#F97316', a2: '#EF4444', claro: '#FB923C', escuro: '#C2410C' },
  { id: 'dourado', nome: 'Dourado', a1: '#F59E0B', a2: '#F97316', claro: '#FBBF24', escuro: '#B45309' },
];

// Margem lateral única de todas as telas
export const PAGINA = 20;

export function comAlfa(hex, alfa) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alfa})`;
}

const ESCURO = {
  fundo: '#07070C',
  superficie: '#111118',
  borda: '#24242F',
  texto: '#FFFFFF',
  textoSuave: '#A1A1B5',
  textoMudo: '#8A8A9A',
  ok: '#34D399',
  okFundo: '#0E1512',
  okBorda: '#17352A',
  aviso: '#FBBF24',
  erro: '#F87171',
  erroFundo: 'rgba(248,113,113,0.10)',
  erroBorda: 'rgba(248,113,113,0.35)',
  cortina: 'rgba(0,0,0,0.6)',
};

const CLARO = {
  fundo: '#F1EFFA',
  superficie: '#FFFFFF',
  borda: '#DCD8EE',
  texto: '#14121F',
  textoSuave: '#4F4C66',
  textoMudo: '#74718C',
  ok: '#059669',
  okFundo: '#ECFDF5',
  okBorda: '#A7F3D0',
  aviso: '#B45309',
  erro: '#DC2626',
  erroFundo: 'rgba(220,38,38,0.08)',
  erroBorda: 'rgba(220,38,38,0.35)',
  cortina: 'rgba(20,18,31,0.45)',
};

export function montarTema(modoEscuro, idDestaque) {
  const d = DESTAQUES.find((x) => x.id === idDestaque) || DESTAQUES[0];
  const base = modoEscuro ? ESCURO : CLARO;
  return {
    ...base,
    modoEscuro,
    a1: d.a1,
    a2: d.a2,
    destaque: modoEscuro ? d.claro : d.escuro,
  };
}