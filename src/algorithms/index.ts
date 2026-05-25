import type { Ad, AlgorithmState } from "../types";

export interface MABAlgorithm {
  selectArm: (state: AlgorithmState, ads: Ad[], randomFn: () => number) => { adId: string; reasoning: string };
}

/**
 * 1. Random Selection (Baseline)
 * Math: P(Select Ad_i) = 1 / K, where K is the total number of ads.
 * Purpose: Serves as a control to measure the Regret of other intelligent algorithms.
 */
export const RandomBandit: MABAlgorithm = {
  selectArm: (_, ads, randomFn) => {
    const randomIndex = Math.floor(randomFn() * ads.length);
    return {
      adId: ads[randomIndex].id,
      reasoning: "Selected randomly as a baseline comparison.",
    };
  },
};

/**
 * 2. Epsilon-Greedy
 * Math: 
 * - With probability ε, select a random arm (Exploration).
 * - With probability 1-ε, select argmax(Q_a), where Q_a is the empirical mean reward of arm a (Exploitation).
 * Purpose: A simple heuristic that guarantees continual exploration while exploiting the best known ad most of the time.
 */
export const EpsilonGreedyBandit: MABAlgorithm = {
  selectArm: (state, ads, randomFn) => {
    const epsilon = state.config.epsilon || 0.1;
    const isExploring = randomFn() < epsilon;

    if (isExploring || state.totalPlays === 0) {
      const randomIndex = Math.floor(randomFn() * ads.length);
      return {
        adId: ads[randomIndex].id,
        reasoning: `Exploration phase (ε=${epsilon}): Testing random ad to discover potential.`,
      };
    }

    let bestAdId = ads[0].id;
    let maxAvgReward = -1;

    for (const ad of ads) {
      const arm = state.arms[ad.id];
      const avgReward = arm && arm.plays > 0 ? arm.rewards / arm.plays : 0;
      if (avgReward > maxAvgReward) {
        maxAvgReward = avgReward;
        bestAdId = ad.id;
      }
    }

    return {
      adId: bestAdId,
      reasoning: `Exploitation phase: Selected ad with highest observed CTR (${(maxAvgReward * 100).toFixed(1)}%).`,
    };
  },
};

/**
 * 3. UCB1 (Upper Confidence Bound)
 * Math: Select argmax(Q_a + c * sqrt(ln(t) / N_a))
 * - Q_a: Empirical mean reward of arm a
 * - t: Total number of plays so far
 * - N_a: Number of times arm a has been played
 * - c: Exploration constant (usually sqrt(2))
 * Purpose: Implements "optimism in the face of uncertainty". Arms that haven't been played much have a high confidence interval bound and get explored automatically.
 */
export const UCB1Bandit: MABAlgorithm = {
  selectArm: (state, ads) => {
    for (const ad of ads) {
      const arm = state.arms[ad.id];
      if (!arm || arm.plays === 0) {
        return {
          adId: ad.id,
          reasoning: "Initial exploration: Testing untested ad to establish baseline.",
        };
      }
    }

    let bestAdId = ads[0].id;
    let maxUCB = -1;

    for (const ad of ads) {
      const arm = state.arms[ad.id];
      const avgReward = arm.rewards / arm.plays;
      const explorationBonus = Math.sqrt((2 * Math.log(state.totalPlays)) / arm.plays);
      const ucbValue = avgReward + explorationBonus;

      if (ucbValue > maxUCB) {
        maxUCB = ucbValue;
        bestAdId = ad.id;
      }
    }

    return {
      adId: bestAdId,
      reasoning: "Selected based on highest Upper Confidence Bound (optimism in the face of uncertainty).",
    };
  },
};

/**
 * 4. Thompson Sampling (Beta-Bernoulli)
 * Math: 
 * - Prior: Beta(α=1, β=1) representing a uniform distribution of the true CTR.
 * - Posterior: Beta(α = 1 + Successes, β = 1 + Failures)
 * - Action: Sample θ_a ~ Beta(α_a, β_a) for each arm, and select argmax(θ_a).
 * Purpose: A fully probabilistic approach that naturally balances exploration/exploitation by sampling from the belief distribution. Highly effective in practice.
 */
export const ThompsonSamplingBandit: MABAlgorithm = {
  selectArm: (state, ads, randomFn) => {
    let bestAdId = ads[0].id;
    let maxSample = -1;

    for (const ad of ads) {
      const arm = state.arms[ad.id];
      const successes = arm ? arm.rewards : 0;
      const failures = arm ? arm.plays - arm.rewards : 0;
      
      const alpha = 1 + successes;
      const beta = 1 + failures;
      
      // Approximation of Beta sampling using Gamma distributions generated via logs
      let x = 0;
      for (let i = 0; i < alpha; i++) x -= Math.log(randomFn());
      let y = 0;
      for (let i = 0; i < beta; i++) y -= Math.log(randomFn());
      
      const sample = (x + y === 0) ? 0 : x / (x + y);

      if (sample > maxSample) {
        maxSample = sample;
        bestAdId = ad.id;
      }
    }

    return {
      adId: bestAdId,
      reasoning: "Sampled highest probability from Bayesian posterior (Beta distribution).",
    };
  },
};

/**
 * 5. Softmax (Boltzmann Exploration)
 * Math: P(Select Ad_i) = exp(Q_i / τ) / Σ exp(Q_j / τ)
 * - Q_i: Empirical mean reward of arm i
 * - τ (temperature): High τ causes random exploration; τ -> 0 causes greedy exploitation.
 * Purpose: Probabilistically selects arms weighted by their expected value, smoothing out the hard cutoff of epsilon-greedy.
 */
export const SoftmaxBandit: MABAlgorithm = {
  selectArm: (state, ads, randomFn) => {
    const temperature = state.config.temperature || 0.1;
    
    if (state.totalPlays < ads.length) {
      return {
        adId: ads[state.totalPlays].id,
        reasoning: "Initial round: Establishing expected values.",
      };
    }

    const expValues = ads.map(ad => {
      const arm = state.arms[ad.id];
      const avgReward = arm && arm.plays > 0 ? arm.rewards / arm.plays : 0;
      return Math.exp(avgReward / temperature);
    });

    const sumExpValues = expValues.reduce((a, b) => a + b, 0);
    const probabilities = expValues.map(v => v / sumExpValues);

    let rand = randomFn();
    let cumulative = 0;
    
    for (let i = 0; i < ads.length; i++) {
      cumulative += probabilities[i];
      if (rand <= cumulative) {
        return {
          adId: ads[i].id,
          reasoning: `Softmax probabilistic selection based on relative values (T=${temperature}).`,
        };
      }
    }

    return {
      adId: ads[0].id,
      reasoning: "Fallback selection.",
    };
  },
};

export const Algorithms: Record<string, MABAlgorithm> = {
  "random": RandomBandit,
  "epsilon-greedy": EpsilonGreedyBandit,
  "ucb1": UCB1Bandit,
  "thompson-sampling": ThompsonSamplingBandit,
  "softmax": SoftmaxBandit,
};
