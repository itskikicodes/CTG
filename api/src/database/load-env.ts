/** Carga ../.env en scripts fuera de Nest (CLI de TypeORM, seed). */
export function loadEnv(): void {
  try {
    process.loadEnvFile();
  } catch {
    // Sin archivo .env: se usan las variables del entorno o los valores por defecto.
  }
}
