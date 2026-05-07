export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ToolResponse {
  content: Array<{
    type: "text";
    text: string;
  }>;
}
