import { Injectable } from '@nestjs/common';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/es';

import { SismoApiDto } from '../dto/sismo-api.dto';
import { SismoClientDto } from '../dto/sismo-client.dto';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(customParseFormat);
dayjs.extend(relativeTime);
dayjs.locale('es');

const ZONA_CHILE = 'America/Santiago';
const FORMATO_ORIGEN = 'YYYY-MM-DD HH:mm:ss';

/**
 * MAPPER.
 * Transforma el DTO externo (crudo, PascalCase, valores como string) en el
 * DTO del cliente. Es una clase pura: no hace peticiones ni toca estado.
 */
@Injectable()
export class SismoMapper {
  /** Leve / Moderado / Fuerte segun la magnitud Richter. */
  private clasificarSeveridad(magnitud: number): string {
    if (magnitud < 4.0) return 'Leve';
    if (magnitud <= 5.5) return 'Moderado';
    return 'Fuerte';
  }

  /** Color del Chip de MUI segun la severidad. */
  private asignarColor(magnitud: number): string {
    if (magnitud < 4.0) return 'success';
    if (magnitud <= 5.5) return 'warning';
    return 'error';
  }

  /**
   * Normaliza la magnitud Richter a una escala visual de 1 a 5
   * para el componente <Rating max={5} readOnly />.
   */
  private escalaVisual(magnitud: number): number {
    if (magnitud < 3.0) return 1;
    if (magnitud < 4.0) return 2;
    if (magnitud < 5.0) return 3;
    if (magnitud < 6.0) return 4;
    return 5;
  }

  /**
   * El servicio externo no entrega identificador. Se deriva uno estable
   * a partir de la fecha y la referencia geografica para usarlo como key.
   */
  private derivarId(api: SismoApiDto): string {
    const base = (api?.Fecha ?? '') + '|' + (api?.RefGeografica ?? '');
    return base.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
  }

  public aClienteDto(api: SismoApiDto): SismoClientDto {
    // La API entrega los numeros como texto: aqui se convierten de verdad.
    const magnitud = Number.parseFloat(api?.Magnitud ?? '0') || 0;
    const profundidad = Number.parseFloat(api?.Profundidad ?? '0') || 0;

    // "2026-11-27 14:50:41" viene sin zona horaria: se interpreta como
    // hora local de Chile y se formatea con dayjs.
    const fecha = dayjs.tz(api?.Fecha, FORMATO_ORIGEN, ZONA_CHILE);

    return {
      id: this.derivarId(api),
      referencia: api?.RefGeografica?.trim() ?? 'Sin referencia',
      magnitud: magnitud,
      profundidad: profundidad,
      profundidadTexto: profundidad + ' km',
      fechaIso: fecha.isValid() ? fecha.toISOString() : null,
      fechaLegible: fecha.isValid() ? fecha.format('DD-MM-YYYY HH:mm') : 'Sin fecha',
      hace: fecha.isValid() ? fecha.fromNow() : 'Sin fecha',
      severidad: this.clasificarSeveridad(magnitud),
      color: this.asignarColor(magnitud),
      estrellas: this.escalaVisual(magnitud),
    };
  }

  public aClienteDtoLista(lista: SismoApiDto[]): SismoClientDto[] {
    return (lista ?? []).map((s) => this.aClienteDto(s));
  }
}
