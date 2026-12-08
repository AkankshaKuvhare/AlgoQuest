export interface HealthCheckResponse {
  status: string;
  database?: string;
  timestamp?: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  level: number;
  total_score: number;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: UserProfile;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface AlgorithmMeta {
  id: string;
  name: string;
  category: string;
  bestCase: string;
  worstCase: string;
  spaceComplexity: string;
  description: string;
}

export interface AlgorithmStep {
  // Unified telemetry schema
  textIndex: number;
  patternIndex: number;
  windowStart: number | null;
  windowEnd: number | null;
  comparison: boolean;
  matched: boolean | null;
  shiftFrom: number | null;
  shiftTo: number | null;
  matchStart: number | null;
  matchEnd: number | null;
  textChar: string | null;
  patternChar: string | null;
  description: string;
  action: string;
  algorithmMetadata: Record<string, any>;

  // Backward-compatible legacy fields
  step_index?: number;
  text_index?: number;
  pattern_index?: number;
  comparison_result?: boolean | null;
  metadata?: Record<string, any>;
}

export interface AlgorithmExecutionResult {
  algorithm: string;
  matches: number[];
  comparisons: number;
  shifts: number;
  execution_time: number;
  steps: AlgorithmStep[];
  lps?: number[];
  lps_steps?: Record<string, any>[];
  collisions?: number;
  pattern_hash?: number;
  hash_base?: number;
  hash_modulus?: number;
  bad_char_table?: Record<string, number>;
  saved_run_id?: number | null;
}

export interface AlgorithmRunRequest {
  text: string;
  pattern: string;
  algorithm: string;
}

export interface ComparisonState {
  charText: string;
  charPattern: string;
  isMatch: boolean | null;
  textIndex: number;
  patternIndex: number;
  action: string;
  description: string;
}

export type BattleAlgorithmKey = 'naive' | 'kmp' | 'rabin_karp' | 'boyer_moore';

export interface BattleResultsMap {
  naive: AlgorithmExecutionResult | null;
  kmp: AlgorithmExecutionResult | null;
  rabin_karp: AlgorithmExecutionResult | null;
  boyer_moore: AlgorithmExecutionResult | null;
}

export interface BattleWinner {
  algorithm: string;
  key: BattleAlgorithmKey;
  reason: string;
  executionTime: number;
  comparisons: number;
}

export type ExplanationLevel = 'beginner' | 'intermediate' | 'expert';

export interface StepExplanation {
  title: string;
  action: string;
  explanation: string;
  concept: string;
  benefit: string;
  complexityInsight?: string;
}

export type BenchmarkDatasetType =
  | 'random'
  | 'repeated'
  | 'worst_case'
  | 'best_case'
  | 'multi_match';

export type BenchmarkAlgorithmOption =
  | 'ALL'
  | 'Naive'
  | 'KMP'
  | 'Rabin-Karp'
  | 'Boyer-Moore';

export interface BenchmarkRunRequest {
  text_size: number;
  pattern_size: number;
  dataset_type: BenchmarkDatasetType;
  algorithms: string[];
}

export interface BenchmarkAlgorithmResult {
  algorithm: string;
  execution_time: number;
  comparisons: number;
  shifts: number;
  matches: number;
}

export interface BenchmarkRunResponse {
  experiment_id?: number | null;
  dataset_type: string;
  text_size: number;
  pattern_size: number;
  results: BenchmarkAlgorithmResult[];
}

export interface BenchmarkDataRow extends BenchmarkAlgorithmResult {
  text_size: number;
  pattern_size: number;
  dataset_type: string;
}
