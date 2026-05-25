export type Ad = {
  id: string;
  name: string;
  trueCtr: number; // The hidden real probability of click (0 to 1)
  imageUrl?: string;
  description?: string;
};

export type AlgorithmId = "random" | "epsilon-greedy" | "ucb1" | "thompson-sampling" | "softmax";

export type AlgorithmConfig = {
  id: AlgorithmId;
  name: string;
  color: string;
  epsilon?: number; // For epsilon-greedy (e.g., 0.1)
  temperature?: number; // For softmax (e.g., 0.1)
};

export type ArmState = {
  adId: string;
  plays: number;
  rewards: number;
};

export type AlgorithmState = {
  config: AlgorithmConfig;
  arms: Record<string, ArmState>;
  totalPlays: number;
  totalReward: number;
  cumulativeRegret: number;
};

export type SimulationStepData = {
  round: number;
  selectedAdId: string;
  reward: 0 | 1; 
  regret: number; 
  reasoning: string; 
};

export type AlgorithmHistory = {
  algorithmId: AlgorithmId;
  steps: SimulationStepData[];
  metricsHistory: {
    round: number;
    cumulativeReward: number;
    cumulativeRegret: number;
    ctr: number;
  }[];
};
