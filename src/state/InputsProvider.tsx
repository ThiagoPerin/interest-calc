'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '@/i18n/I18nProvider';
import { defaultInputs, resetInputs, sanitizeInputs, type Inputs } from './inputs';

const STORAGE_KEY = 'interest-calc:v2:inputs';

interface InputsContextValue {
  inputs: Inputs;
  /** Atualiza parte das entradas. */
  update: (patch: Partial<Inputs> | ((prev: Inputs) => Partial<Inputs>)) => void;
  reset: () => void;
}

const InputsContext = createContext<InputsContextValue | null>(null);

/**
 * Estado das entradas, compartilhado entre as seções e lembrado no localStorage
 * (sobrevive à troca de idioma, que troca de layout raiz).
 */
export function InputsProvider({ children }: { children: React.ReactNode }) {
  const { locale } = useI18n();
  const [inputs, setInputs] = useState<Inputs>(() => defaultInputs(locale));
  const loaded = useRef(false);

  // Carrega depois da hidratação (o HTML estático usa o exemplo padrão).
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza com o localStorage uma vez, após a hidratação
      if (saved) setInputs(sanitizeInputs(JSON.parse(saved), locale));
    } catch {
      // localStorage indisponível ou JSON inválido: segue com o exemplo.
    }
    loaded.current = true;
  }, [locale]);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(inputs));
    } catch {
      // Sem persistência (modo privado, cota): o app continua funcionando.
    }
  }, [inputs]);

  const update = useCallback<InputsContextValue['update']>((patch) => {
    setInputs((prev) => ({ ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) }));
  }, []);
  const reset = useCallback(() => setInputs((prev) => resetInputs(prev, locale)), [locale]);

  const value = useMemo(() => ({ inputs, update, reset }), [inputs, update, reset]);
  return <InputsContext.Provider value={value}>{children}</InputsContext.Provider>;
}

export function useInputs(): InputsContextValue {
  const ctx = useContext(InputsContext);
  if (!ctx) throw new Error('useInputs precisa estar dentro de <InputsProvider>');
  return ctx;
}
