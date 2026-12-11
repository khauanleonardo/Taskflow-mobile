import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { montarTema } from './cores';

const CHAVE_PREFS = 'taskflow:prefs';
const CHAVE_FOTO = 'taskflow:foto';

export const PADRAO = {
  tema: 'escuro',
  cor: 'roxo',
  fundo: 'aurora',
  estilo: 'solido',
  intensidade: 60,
  vibracao: true,
  reduzir: false,
  nome: '',
};

const TemaContext = createContext(null);

export function TemaProvider({ children }) {
  const sistema = useColorScheme();
  const [prefs, setPrefs] = useState(PADRAO);
  const [foto, setFoto] = useState(null);
  const [pronto, setPronto] = useState(false);

  // Ao abrir o app: lê as preferências guardadas no aparelho
  useEffect(() => {
    async function carregar() {
      try {
        const [p, f] = await Promise.all([
          AsyncStorage.getItem(CHAVE_PREFS),
          AsyncStorage.getItem(CHAVE_FOTO),
        ]);
        if (p) setPrefs({ ...PADRAO, ...JSON.parse(p) });
        if (f) setFoto(f);
      } catch (e) {
        // sem nada salvo: fica o padrão
      } finally {
        setPronto(true);
      }
    }
    carregar();
  }, []);

  // Guarda as mudanças (com uma pausa, para o controle de intensidade não gravar a cada passo)
  useEffect(() => {
    if (!pronto) return undefined;
    const id = setTimeout(() => {
      AsyncStorage.setItem(CHAVE_PREFS, JSON.stringify(prefs)).catch(() => {});
    }, 300);
    return () => clearTimeout(id);
  }, [prefs, pronto]);

  function atualizar(parcial) {
    setPrefs((anterior) => ({ ...anterior, ...parcial }));
  }

  async function definirFoto(uri) {
    setFoto(uri);
    try {
      if (uri) await AsyncStorage.setItem(CHAVE_FOTO, uri);
      else await AsyncStorage.removeItem(CHAVE_FOTO);
    } catch (e) {
      // sem espaço ou erro de leitura: a foto vale só nesta sessão
    }
  }

  function restaurar() {
    setPrefs(PADRAO);
    definirFoto(null);
  }

  const modoEscuro = prefs.tema === 'auto' ? sistema !== 'light' : prefs.tema === 'escuro';
  const tema = useMemo(() => montarTema(modoEscuro, prefs.cor), [modoEscuro, prefs.cor]);

  const valor = useMemo(
    () => ({
      tema,
      prefs,
      foto,
      pronto,
      vidro: prefs.estilo === 'vidro',
      atualizar,
      definirFoto,
      restaurar,
    }),
    [tema, prefs, foto, pronto]
  );

  return <TemaContext.Provider value={valor}>{children}</TemaContext.Provider>;
}

export function useTema() {
  const contexto = useContext(TemaContext);
  if (!contexto) {
    throw new Error('useTema deve ser usado dentro do TemaProvider');
  }
  return contexto;
}

// Vibrações que respeitam a preferência "Vibração ao tocar"
export function useHaptico() {
  const { prefs } = useTema();
  return useMemo(
    () => ({
      leve: () => prefs.vibracao && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}),
      selecao: () => prefs.vibracao && Haptics.selectionAsync().catch(() => {}),
      sucesso: () =>
        prefs.vibracao &&
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}),
      erro: () =>
        prefs.vibracao &&
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {}),
    }),
    [prefs.vibracao]
  );
}