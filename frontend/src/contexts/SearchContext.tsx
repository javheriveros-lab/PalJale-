import React, { createContext, useContext, useRef, useState } from 'react';
import { TextInput } from 'react-native';

// Estado de búsqueda compartido entre el buscador del navbar (WebAppShell,
// global a toda la app web) y la pantalla de inicio (que filtra el catálogo
// con el mismo texto). Vive aquí porque ambos están en ramas distintas del
// árbol y no hay forma de pasarlo por props.
type SearchContextValue = {
  q: string;
  setQ: (q: string) => void;
  inputRef: React.RefObject<TextInput | null>;
};

const SearchContext = createContext<SearchContextValue | undefined>(undefined);

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [q, setQ] = useState('');
  const inputRef = useRef<TextInput>(null);
  return <SearchContext.Provider value={{ q, setQ, inputRef }}>{children}</SearchContext.Provider>;
}

export function useSearch() {
  const ctx = useContext(SearchContext);
  if (!ctx) throw new Error('useSearch debe usarse dentro de SearchProvider');
  return ctx;
}
