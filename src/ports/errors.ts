export type ErrorCategory = "transient" | "validation" | "business" | "permission";

const RETRYABLE_CATEGORIES: ReadonlySet<ErrorCategory> = new Set(["transient", "validation"]);

export class CategorizedError extends Error {
  constructor(
    message: string,
    public readonly category: ErrorCategory
  ) {
    super(message);
    this.name = new.target.name;
  }

  get isRetryable(): boolean {
    return RETRYABLE_CATEGORIES.has(this.category);
  }
}

export class ResourceNotFoundError extends CategorizedError {
  constructor(message: string) {
    super(message, "validation");
  }
}

export class ValidationError extends CategorizedError {
  constructor(message: string) {
    super(message, "validation");
  }
}

export class BusinessError extends CategorizedError {
  constructor(message: string) {
    super(message, "business");
  }
}

export class PermissionError extends CategorizedError {
  constructor(message: string) {
    super(message, "permission");
  }
}

export class TransientError extends CategorizedError {
  constructor(message: string) {
    super(message, "transient");
  }
}
