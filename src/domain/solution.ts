export interface RawSolution {
  solutionid?: string;
  uniquename?: string;
  friendlyname?: string;
}

export interface RawSolutionList {
  value?: RawSolution[];
}

export interface SolutionInfo {
  id: string;
  uniqueName: string;
  friendlyName: string;
}

export function buildSolutionList(raw: RawSolutionList): SolutionInfo[] {
  return (raw.value ?? [])
    .filter((solution): solution is Required<RawSolution> => Boolean(solution.solutionid))
    .map((solution) => ({
      id: solution.solutionid,
      uniqueName: solution.uniquename ?? "?",
      friendlyName: solution.friendlyname ?? solution.uniquename ?? "?",
    }));
}
