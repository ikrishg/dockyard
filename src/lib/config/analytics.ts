type AnalyticsWindow = Window & { dataLayer?: unknown[] };

/** Google Analytics. Does nothing unless VITE_GA_MEASUREMENT_ID is set at build time. */
export function startAnalytics() {
  const id = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (!id) return;

  const dataLayer = ((window as AnalyticsWindow).dataLayer ??= []);
  // gtag.js only reads real `arguments` objects, not arrays.
  const gtag: (...args: unknown[]) => void = function () {
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  };
  gtag("js", new Date());
  gtag("config", id);

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.append(script);
}
