export type HealthResponse = {
  status: "ok";
  timestamp: string;
};

// One field-level problem inside an error response (e.g. a failed validation rule).
export type ErrorDetail = {
  field?: string;
  message: string;
};

export type ApiErrorResponse = {
  success: false;
  message: string;
  error: { code: string; details: ErrorDetail[] };
};

// A business category, as returned by GET /categories.
export type Category = {
  categoryId: number;
  categoryName: string;
};

export type CategoriesResponse = {
  categories: Category[];
};
