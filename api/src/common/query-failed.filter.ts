import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import { QueryFailedError } from 'typeorm';

const PG_ERRORS: Record<string, { status: number; message: string }> = {
  '23505': { status: HttpStatus.CONFLICT, message: 'El registro ya existe' },
  '23503': {
    status: HttpStatus.CONFLICT,
    message: 'Referencia inválida o registro en uso',
  },
  '23514': {
    status: HttpStatus.BAD_REQUEST,
    message: 'Los datos no cumplen una restricción',
  },
};

/** Traduce errores de restricciones de Postgres a respuestas HTTP claras. */
@Catch(QueryFailedError)
export class QueryFailedFilter implements ExceptionFilter {
  catch(exception: QueryFailedError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const driverError = exception.driverError as {
      code?: string;
      constraint?: string;
      detail?: string;
    };
    const mapped = driverError.code ? PG_ERRORS[driverError.code] : undefined;
    if (!mapped) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Error interno',
      });
      return;
    }
    res.status(mapped.status).json({
      statusCode: mapped.status,
      message: mapped.message,
      constraint: driverError.constraint,
      detail: driverError.detail,
    });
  }
}
