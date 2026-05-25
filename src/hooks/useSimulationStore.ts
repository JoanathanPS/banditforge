import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Ad, AlgorithmConfig, AlgorithmHistory, AlgorithmState } from '../types';
import { runSimulationStep, generateRewardMatrix, mulberry32 } from '../lib/simulationEngine';

export type SimulationStatus = 'idle' | 'running' | 'paused' | 'completed';

interface SimulationStore {
  // Config
  ads: Ad[];
  algorithms: AlgorithmConfig[];
  totalRounds: number;
  seed: number;
  
  // State
  status: SimulationStatus;
  currentRound: number;
  simulationSpeedMs: number;
  rewardMatrix: Record<string, (0 | 1)[]>;
  
  // Data
  algorithmStates: Record<string, AlgorithmState>;
  algorithmHistory: Record<string, AlgorithmHistory>;
  
  // Actions
  setAds: (ads: Ad[]) => void;
  setAlgorithms: (algorithms: AlgorithmConfig[]) => void;
  setTotalRounds: (rounds: number) => void;
  setSimulationSpeed: (ms: number) => void;
  setSeed: (seed: number) => void;
  
  // Engine Actions
  initializeSimulation: () => void;
  stepSimulation: () => void;
  playSimulation: () => void;
  pauseSimulation: () => void;
  resetSimulation: () => void;
  fastForwardSimulation: () => void;
}

// Default dummy data for initial state
const defaultAds: Ad[] = [
  { id: 'ad1', name: 'Control Ad', trueCtr: 0.05 },
  { id: 'ad2', name: 'Variant A', trueCtr: 0.08 },
  { id: 'ad3', name: 'Variant B', trueCtr: 0.04 },
  { id: 'ad4', name: 'Variant C', trueCtr: 0.12 },
];

const defaultAlgorithms: AlgorithmConfig[] = [
  { id: 'random', name: 'Random Selection', color: 'hsl(var(--chart-1))' },
  { id: 'epsilon-greedy', name: 'Epsilon-Greedy', color: 'hsl(var(--chart-2))', epsilon: 0.1 },
  { id: 'ucb1', name: 'UCB1', color: 'hsl(var(--chart-3))' },
  { id: 'thompson-sampling', name: 'Thompson Sampling', color: 'hsl(var(--chart-4))' },
];

export const useSimulationStore = create<SimulationStore>()(persist((set, get) => {
  
  let playInterval: ReturnType<typeof setInterval> | null = null;

  return {
    ads: defaultAds,
    algorithms: defaultAlgorithms,
    totalRounds: 1000,
    seed: 42,
    
    status: 'idle',
    currentRound: 0,
    simulationSpeedMs: 100,
    rewardMatrix: {}, // 100ms per step by default
    
    algorithmStates: {},
    algorithmHistory: {},
    
    setAds: (ads) => set({ ads }),
    setAlgorithms: (algorithms) => set({ algorithms }),
    setTotalRounds: (totalRounds) => set({ totalRounds }),
    setSeed: (seed) => set({ seed }),
    setSimulationSpeed: (simulationSpeedMs) => {
      set({ simulationSpeedMs });
      // If running, restart interval with new speed
      const { status, playSimulation, pauseSimulation } = get();
      if (status === 'running') {
        pauseSimulation();
        playSimulation();
      }
    },
    
    initializeSimulation: () => {
      const { algorithms, ads, totalRounds, seed } = get();
      const initialStates: Record<string, AlgorithmState> = {};
      const initialHistory: Record<string, AlgorithmHistory> = {};
      
      const rewardMatrix = generateRewardMatrix(ads, totalRounds, seed);
      
      algorithms.forEach(algo => {
        initialStates[algo.id] = {
          config: algo,
          arms: {},
          totalPlays: 0,
          totalReward: 0,
          cumulativeRegret: 0,
        };
        initialHistory[algo.id] = {
          algorithmId: algo.id,
          steps: [],
          metricsHistory: [],
        };
      });
      
      set({
        status: 'idle',
        currentRound: 0,
        algorithmStates: initialStates,
        algorithmHistory: initialHistory,
        rewardMatrix,
      });
    },
    
    stepSimulation: () => {
      const { status, currentRound, totalRounds, ads, algorithmStates, algorithmHistory, rewardMatrix, seed, pauseSimulation } = get();
      
      if (currentRound >= totalRounds) {
        pauseSimulation();
        set({ status: 'completed' });
        return;
      }
      
      const nextRound = currentRound + 1;
      const randomFn = mulberry32(seed + nextRound);
      
      const { updatedState, updatedHistory } = runSimulationStep(
        nextRound,
        ads,
        algorithmStates,
        algorithmHistory,
        rewardMatrix,
        randomFn
      );
      
      set({
        currentRound: nextRound,
        algorithmStates: updatedState,
        algorithmHistory: updatedHistory,
        status: nextRound >= totalRounds ? 'completed' : status,
      });
      
      if (nextRound >= totalRounds) {
        pauseSimulation();
      }
    },
    
    playSimulation: () => {
      const { status, currentRound, simulationSpeedMs, initializeSimulation } = get();
      
      if (status === 'completed') return;
      if (currentRound === 0 && status === 'idle') {
        initializeSimulation();
      }
      
      set({ status: 'running' });
      
      if (playInterval) clearInterval(playInterval);
      
      playInterval = setInterval(() => {
        const store = get();
        if (store.status !== 'running') {
          if (playInterval) clearInterval(playInterval);
          return;
        }
        store.stepSimulation();
      }, simulationSpeedMs);
    },
    
    pauseSimulation: () => {
      if (playInterval) {
        clearInterval(playInterval);
        playInterval = null;
      }
      const { status } = get();
      if (status === 'running') {
        set({ status: 'paused' });
      }
    },
    
    resetSimulation: () => {
      const { pauseSimulation, initializeSimulation } = get();
      pauseSimulation();
      initializeSimulation();
    },
    
    fastForwardSimulation: () => {
      const { status, pauseSimulation, currentRound, totalRounds, ads, rewardMatrix, seed } = get();
      pauseSimulation();
      
      if (status === 'idle' && currentRound === 0) {
        get().initializeSimulation();
      }
      
      let current = get().currentRound;
      let currentState = get().algorithmStates;
      let currentHistory = get().algorithmHistory;
      
      // Run the rest of the simulation synchronously
      while (current < totalRounds) {
        current += 1;
        const randomFn = mulberry32(seed + current);
        const result = runSimulationStep(current, ads, currentState, currentHistory, rewardMatrix, randomFn);
        currentState = result.updatedState;
        currentHistory = result.updatedHistory;
      }
      
      set({
        currentRound: totalRounds,
        algorithmStates: currentState,
        algorithmHistory: currentHistory,
        status: 'completed'
      });
    }
  };
}, { name: 'banditforge-storage' }));
