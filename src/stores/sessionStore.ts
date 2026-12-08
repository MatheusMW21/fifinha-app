import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { FifaVersion, DrawResult, TournamentState } from '../types'
import { safeStorage } from './storage'

interface SessionState {
  selectedVersion: FifaVersion | null
  currentResult: DrawResult | null
  history: DrawResult[]
  tournament: TournamentState | null
}

interface SessionActions {
  setVersion: (version: FifaVersion) => void
  setCurrentResult: (result: DrawResult) => void
  clearSession: () => void
  startTournament: (version: FifaVersion, competition: 'champions-league') => void
  endTournament: () => void
  advanceTournamentRound: (result: DrawResult) => void
}

export const useSessionStore = create<SessionState & SessionActions>()(
  persist(
    (set) => ({
      selectedVersion: null,
      currentResult: null,
      history: [],
      tournament: null,

      setVersion: (selectedVersion) => set({ selectedVersion }),

      setCurrentResult: (result) =>
        set((state) => ({
          currentResult: result,
          history: [result, ...state.history].slice(0, 50),
        })),

      clearSession: () => set({ selectedVersion: null, currentResult: null, history: [] }),

      startTournament: (version, competition) =>
        set({
          tournament: { rounds: [], version, competition },
        }),

      endTournament: () => set({ tournament: null }),

      advanceTournamentRound: (result) =>
        set((state) => {
          if (!state.tournament) return {}
          return {
            tournament: {
              ...state.tournament,
              rounds: [...state.tournament.rounds, result],
            },
          }
        }),
    }),
    {
      name: 'fifinha-session-v1',
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({ selectedVersion: state.selectedVersion }),
    },
  ),
)
