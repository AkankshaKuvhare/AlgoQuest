import { BattleAlgorithmKey, BattleResultsMap } from '../../types';

export function hasBattleResults(results: BattleResultsMap): boolean {
  return Object.values(results).some(Boolean);
}

export function isBattleComplete(
  results: BattleResultsMap,
  completedAlgorithms: Record<BattleAlgorithmKey, boolean>
): boolean {
  const presentKeys = (Object.keys(results) as BattleAlgorithmKey[]).filter((key) =>
    Boolean(results[key])
  );
  return presentKeys.length > 0 && presentKeys.every((key) => completedAlgorithms[key]);
}
