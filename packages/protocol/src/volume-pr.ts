export interface VolumePRResult {
  total_reps: number;
  is_pr: boolean;
  previous_pr?: number;
}

export function computeVolumePR(
  sets: { reps: number }[],
  previousBestReps: number | null,
): VolumePRResult {
  const total_reps = sets.reduce((sum, s) => sum + s.reps, 0);
  if (sets.length === 0) {
    return { total_reps: 0, is_pr: false };
  }
  const previous_pr = previousBestReps ?? undefined;
  const is_pr = previousBestReps === null || total_reps > previousBestReps;
  return { total_reps, is_pr, previous_pr };
}
