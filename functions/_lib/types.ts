export interface PagesEnv {
  PUBLIC_POSTHOG_KEY?: string;
  PUBLIC_POSTHOG_HOST?: string;
  ASSETS?: {
    fetch: (input: Request | string) => Promise<Response>;
  };
}

export interface PagesContext {
  request: Request;
  env: PagesEnv;
  waitUntil: (promise: Promise<unknown>) => void;
  next: () => Promise<Response>;
}

export type PagesHandler = (context: PagesContext) => Response | Promise<Response>;
