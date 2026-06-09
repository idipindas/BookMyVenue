import { DataSource } from "typeorm";

import { env } from "./env";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: env.db.host,
  port: env.db.port,
  username: env.db.username,
  password: env.db.password,
  database: env.db.name,
  synchronize: env.db.synchronize,
  logging: env.db.logging,
  entities: ["src/entities/**/*.ts", "dist/entities/**/*.js"],
  migrations: ["src/migrations/**/*.ts", "dist/migrations/**/*.js"],
});
