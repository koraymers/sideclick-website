export interface PagesContext {
  request: Request;
  waitUntil: (promise: Promise<unknown>) => void;
  next: () => Promise<Response>;
}

export type PagesHandler = (context: PagesContext) => Response | Promise<Response>;
