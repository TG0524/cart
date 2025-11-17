import { create } from "zustand";
import { EngineState } from "@/game/engine";
import { Socket } from "socket.io-client";

interface GameStore {
  socket: Socket | null;
  roomCode: string | null;
  playerId: string | null;
  gameState: EngineState | null;
  selectedCards: string[];
  
  setSocket: (socket: Socket) => void;
  setRoomCode: (code: string) => void;
  setPlayerId: (id: string) => void;
  setGameState: (state: EngineState) => void;
  toggleCardSelection: (cardId: string) => void;
  clearSelection: () => void;
}

export const useGameStore = create<GameStore>((set) => ({
  socket: null,
  roomCode: null,
  playerId: null,
  gameState: null,
  selectedCards: [],
  
  setSocket: (socket) => set({ socket }),
  setRoomCode: (code) => set({ roomCode: code }),
  setPlayerId: (id) => set({ playerId: id }),
  setGameState: (state) => set({ gameState: state }),
  toggleCardSelection: (cardId) => set((state) => ({
    selectedCards: state.selectedCards.includes(cardId)
      ? state.selectedCards.filter(id => id !== cardId)
      : [...state.selectedCards, cardId]
  })),
  clearSelection: () => set({ selectedCards: [] })
}));
