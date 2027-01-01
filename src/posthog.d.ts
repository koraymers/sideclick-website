// window.posthog is created by the snippet in src/components/posthog.astro.
// It is absent when PostHog is not configured, so always call it with `?.`.
interface Window {
  posthog?: {
    capture: (event: string, properties?: Record<string, unknown>) => void;
    captureLog: (log: {
      body: string;
      level: 'info' | 'warn' | 'error';
      attributes?: Record<string, unknown>;
    }) => void;
  };
}
