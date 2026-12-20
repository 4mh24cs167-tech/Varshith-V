export default {
  output: process.env.PORTFOLIO_EXPORT === "1" ? "export" : undefined,
  devIndicators: false,
  poweredByHeader: false,
  outputFileTracingRoot: import.meta.dirname,
};
