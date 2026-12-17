import { create } from 'zustand';

/** Estado compartilhado entre o HTML e a cena 3D (o canvas lê; as seções escrevem). */
interface UniverseState {
  /** Produto destacado manualmente (passar o dedo/mouse no índice do ecossistema). */
  hover: string | null;
  setHover: (id: string | null) => void;
  /** 'webgl' = cena ativa; 'static' = sem WebGL ou movimento reduzido. */
  mode: 'pending' | 'webgl' | 'static';
  setMode: (m: UniverseState['mode']) => void;
  /** O filme cobre a tela inteira agora (a cena 3D pode pausar). */
  filmCover: boolean;
  setFilmCover: (v: boolean) => void;
}

export const useUniverse = create<UniverseState>((set) => ({
  hover: null,
  setHover: (hover) => set({ hover }),
  mode: 'pending',
  setMode: (mode) => set({ mode }),
  filmCover: false,
  setFilmCover: (filmCover) => set({ filmCover }),
}));
