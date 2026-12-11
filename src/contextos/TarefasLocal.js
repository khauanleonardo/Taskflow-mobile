import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';

// Guarda no app quais tarefas a pessoa marcou como feitas (ainda não vai para a API)
const TarefasLocalContext = createContext(null);

export function TarefasLocalProvider({ children }) {
  const { logado } = useAuth();
  const [mapa, setMapa] = useState({});

  useEffect(() => {
    if (!logado) setMapa({});
  }, [logado]);

  const estaFeita = useCallback(
    (tarefa) => (tarefa.id in mapa ? mapa[tarefa.id] : !!tarefa.concluida_em),
    [mapa]
  );

  const alternar = useCallback((tarefa) => {
    setMapa((anterior) => {
      const atual = tarefa.id in anterior ? anterior[tarefa.id] : !!tarefa.concluida_em;
      return { ...anterior, [tarefa.id]: !atual };
    });
  }, []);

  const valor = useMemo(() => ({ estaFeita, alternar }), [estaFeita, alternar]);

  return <TarefasLocalContext.Provider value={valor}>{children}</TarefasLocalContext.Provider>;
}

export function useTarefasLocal() {
  const contexto = useContext(TarefasLocalContext);
  if (!contexto) {
    throw new Error('useTarefasLocal deve ser usado dentro do TarefasLocalProvider');
  }
  return contexto;
}