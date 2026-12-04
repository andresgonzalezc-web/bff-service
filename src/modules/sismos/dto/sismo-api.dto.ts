/**
 * DTO EXTERNO.
 * Tipado de la respuesta cruda de api.gael.cloud (Centro Sismologico Nacional).
 *
 * Nota: el servicio externo entrega las claves en PascalCase y los valores
 * numericos como string. Este DTO refleja eso tal cual, sin corregir nada:
 * la correccion es responsabilidad del mapper.
 */
export class SismoApiDto {
  Fecha: string;          // "2026-11-27 14:50:41" (hora local de Chile, sin zona)
  Profundidad: string;    // "34"   -> string, no number
  Magnitud: string;       // "4.0"  -> string, no number
  RefGeografica: string;  // "33 km al O de Arauco"
  FechaUpdate: string;    // metadata del servicio, la UI no la necesita
}
