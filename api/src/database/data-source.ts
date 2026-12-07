import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { buildDataSourceOptions } from '../config/database.config.js';
import { loadEnv } from './load-env.js';

loadEnv();

/** Usado por el CLI de TypeORM: `pnpm migration:run`, `migration:generate`… */
export default new DataSource(buildDataSourceOptions());
