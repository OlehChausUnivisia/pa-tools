import { BusinessError, ValidationError } from "../ports/errors.js";

export class NoEnvironmentSelected extends BusinessError {
  constructor() {
    super("No environment selected. Run pa_environments then pa_use_environment first.");
  }
}

export class NoSolutionSelected extends BusinessError {
  constructor() {
    super("No solution selected. Run pa_solutions then pa_use_solution first.");
  }
}

export class EnvironmentNotFound extends ValidationError {
  constructor(environmentId: string) {
    super(`Environment "${environmentId}" not found. Run pa_environments to list available environments.`);
  }
}

export class SolutionNotFound extends ValidationError {
  constructor(solutionId: string) {
    super(`Solution "${solutionId}" not found. Run pa_solutions to list available solutions.`);
  }
}

export class ActionNotFound extends ValidationError {
  constructor(actionName: string) {
    super(`Action "${actionName}" not found.`);
  }
}
