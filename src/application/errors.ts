export class NoEnvironmentSelected extends Error {
  constructor() {
    super("No environment selected. Run pa_environments then pa_use_environment first.");
  }
}

export class NoSolutionSelected extends Error {
  constructor() {
    super("No solution selected. Run pa_solutions then pa_use_solution first.");
  }
}

export class EnvironmentNotFound extends Error {
  constructor(environmentId: string) {
    super(`Environment "${environmentId}" not found. Run pa_environments to list available environments.`);
  }
}

export class SolutionNotFound extends Error {
  constructor(solutionId: string) {
    super(`Solution "${solutionId}" not found. Run pa_solutions to list available solutions.`);
  }
}

export class ActionNotFound extends Error {
  constructor(actionName: string) {
    super(`Action "${actionName}" not found.`);
  }
}
