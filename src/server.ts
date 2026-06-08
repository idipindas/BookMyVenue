import "reflect-metadata";

import { AppDataSource } from "./config/data-source";
import { env } from "./config/env";
import { createApp } from "./app";

const startServer = async () => {
  try {
    await AppDataSource.initialize();

    const app = createApp();

    app.listen(env.port, () => {
      console.log(`Server running on port ${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
};

void startServer();
