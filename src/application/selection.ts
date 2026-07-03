import type { Selection } from "../domain/selection.js";
import { NoEnvironmentSelected, NoSolutionSelected } from "./errors.js";

export function requireEnvironment(selection: Selection): { orgUrl: string; envId: string } {
  if (!selection.orgUrl || !selection.envId) {
    throw new NoEnvironmentSelected();
  }
  return { orgUrl: selection.orgUrl, envId: selection.envId };
}

export function requireSolution(selection: Selection): string {
  if (!selection.solutionId) {
    throw new NoSolutionSelected();
  }
  return selection.solutionId;
}
