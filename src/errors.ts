export class McpToolError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 500
  ) {
    super(message);
    this.name = "McpToolError";
  }
}

export class NotFoundError extends McpToolError {
  constructor(entity: string, id: string) {
    super("NOT_FOUND", `${entity} not found: ${id}`, 404);
  }
}

export class ValidationError extends McpToolError {
  constructor(message: string) {
    super("VALIDATION_ERROR", message, 400);
  }
}

export class DatabaseError extends McpToolError {
  constructor(message: string, public readonly cause?: Error) {
    super("DATABASE_ERROR", message, 500);
  }
}
