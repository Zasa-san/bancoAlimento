interface ApiErrorDetail {
  code: string;
  path: (string | number)[];
  message: string;
}

interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
}

export type { ApiErrorBody, ApiErrorDetail };
