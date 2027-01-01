import { createApp } from "./app.js";
import { env } from "./config/env.js";

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(
    JSON.stringify({
      event: "server_started",
      service: "leadvertize-backend",
      env: env.nodeEnv,
      port: env.port,
      corsOrigins: env.corsOrigins,
    })
  );
});

const shutdown = (signal: string) => {
  console.log(JSON.stringify({ event: "server_shutdown", signal }));
  server.close(() => {
    process.exit(0);
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
