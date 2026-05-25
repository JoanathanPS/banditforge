import type { Ad, AlgorithmState, AlgorithmHistory, SimulationStepData } from "../types";
import { Algorithms } from "../algorithms";

// Seeded random number generator (Mulberry32)
export function mulberry32(a: number) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}

/**
 * Pre-generates the exact sequence of ad rewards for fairness.
 * This guarantees every algorithm faces the exact same environment matrix.
 */
export function generateRewardMatrix(ads: Ad[], totalRounds: number, seed: number = 42) {
  const randomFn = mulberry32(seed);
  const matrix: Record<string, (0 | 1)[]> = {};
  
  ads.forEach(ad => {
    matrix[ad.id] = Array(totalRounds).fill(0).map(() => 
      randomFn() < ad.trueCtr ? 1 : 0
    );
  });
  
  return matrix;
}

/**
 * Runs a single round of simulation for all active algorithms.
 */
export function runSimulationStep(
  round: number,
  ads: Ad[],
  algorithmsState: Record<string, AlgorithmState>,
  algorithmsHistory: Record<string, AlgorithmHistory>,
  rewardMatrix: Record<string, (0 | 1)[]>,
  randomFn: () => number
) {
  const optimalAd = ads.reduce((prev, current) => 
    (prev.trueCtr > current.trueCtr) ? prev : current
  );

  const updatedState = { ...algorithmsState };
  const updatedHistory = { ...algorithmsHistory };

  Object.values(updatedState).forEach((algoState) => {
    const algoId = algoState.config.id;
    const algorithm = Algorithms[algoId];
    
    if (!algorithm) return;

    // 1. Select Arm using seeded PRNG (so stochastic algorithms are reproducible)
    const { adId: selectedAdId, reasoning } = algorithm.selectArm(algoState, ads, randomFn);
    const selectedAd = ads.find(a => a.id === selectedAdId)!;

    // 2. Observe Reward from pre-generated matrix (fair comparison)
    // Round is 1-indexed for display, but array is 0-indexed
    const reward = rewardMatrix[selectedAdId][round - 1];

    // 3. Calculate Regret
    const regret = optimalAd.trueCtr - selectedAd.trueCtr;

    // 4. Update State
    const currentArm = algoState.arms[selectedAdId] || { adId: selectedAdId, plays: 0, rewards: 0 };
    
    algoState.arms[selectedAdId] = {
      ...currentArm,
      plays: currentArm.plays + 1,
      rewards: currentArm.rewards + reward,
    };

    algoState.totalPlays += 1;
    algoState.totalReward += reward;
    algoState.cumulativeRegret += regret;

    // 5. Record History
    const stepData: SimulationStepData = {
      round,
      selectedAdId,
      reward,
      regret,
      reasoning
    };

    if (!updatedHistory[algoId]) {
      updatedHistory[algoId] = {
        algorithmId: algoId,
        steps: [],
        metricsHistory: []
      };
    }

    updatedHistory[algoId].steps.push(stepData);
    updatedHistory[algoId].metricsHistory.push({
      round,
      cumulativeReward: algoState.totalReward,
      cumulativeRegret: algoState.cumulativeRegret,
      ctr: algoState.totalReward / algoState.totalPlays,
    });
  });

  return { updatedState, updatedHistory };
}
