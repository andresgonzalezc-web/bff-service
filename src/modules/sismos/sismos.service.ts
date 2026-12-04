import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

import { SismoApiDto } from './dto/sismo-api.dto';
import { SismosRespuestaDto } from './dto/sismo-client.dto';
import { SismoMapper } from './mapper/sismo.mapper';

// API publica: Centro Sismologico Nacional via Gael Cloud.
const API_EXTERNA = 'https://api.gael.cloud/general/public/sismos';
const TIMEOUT_MS = 8000;

@Injectable()
export class SismosService {
  private readonly logger = new Logger(SismosService.name);

  constructor(
    private readonly http: HttpService,
    private readonly mapper: SismoMapper,
  ) {}

  async obtenerSismos(): Promise<SismosRespuestaDto> {
    try {
      const respuesta = await firstValueFrom(
        this.http.get<SismoApiDto[]>(API_EXTERNA, { timeout: TIMEOUT_MS }),
      );

      // Si la API responde algo que no es un arreglo, se trata como degradado.
      if (!Array.isArray(respuesta.data)) {
        this.logger.warn('La API externa no devolvio un arreglo');
        return this.respuestaDegradada('El servicio sismologico devolvio un formato inesperado');
      }

      const sismos = this.mapper.aClienteDtoLista(respuesta.data);

      return {
        sismos: sismos,
        total: sismos.length,
        consultadoEn: new Date().toISOString(),
        degradado: false,
        mensaje: 'Datos obtenidos del Centro Sismologico Nacional',
      };
    } catch (error) {
      // Resiliencia: timeout, 5xx o caida de la API externa.
      // El BFF no colapsa ni propaga la traza: entrega una respuesta degradada.
      this.logger.error('La API externa no respondio: ' + (error?.message ?? 'error desconocido'));
      return this.respuestaDegradada('El servicio sismologico no esta disponible en este momento');
    }
  }

  /** Respuesta degradada: estructura valida y vacia, nunca un 500 al cliente. */
  private respuestaDegradada(mensaje: string): SismosRespuestaDto {
    return {
      sismos: [],
      total: 0,
      consultadoEn: new Date().toISOString(),
      degradado: true,
      mensaje: mensaje,
    };
  }
}
