/**
 * DTO CLIENTE / FRONTEND.
 * Modelo limpio y tipado con lo que la UI necesita, y nada mas.
 *
 * Diferencias con el DTO externo:
 *   - claves en camelCase
 *   - magnitud y profundidad como number
 *   - se descarta FechaUpdate (metadata interna del servicio)
 *   - se agregan campos derivados que la UI no deberia calcular
 */
export class SismoClientDto {
  id: string;              // derivado: el servicio externo no entrega identificador
  referencia: string;      // "33 km al O de Arauco"
  magnitud: number;        // 4.0
  profundidad: number;     // 34
  profundidadTexto: string;// "34 km"
  fechaIso: string;        // ISO con offset de Chile
  fechaLegible: string;    // "27-11-2026 14:50"
  hace: string;            // "hace 2 horas"
  severidad: string;       // "Leve" | "Moderado" | "Fuerte"
  color: string;           // "success" | "warning" | "error" -> para el Chip
  estrellas: number;       // 1 a 5 -> para el Rating
}

/**
 * Envoltorio de la respuesta del BFF.
 * El campo `degradado` permite que el frontend avise al usuario cuando los
 * datos vienen del fallback y no del servicio real.
 */
export class SismosRespuestaDto {
  sismos: SismoClientDto[];
  total: number;
  consultadoEn: string;
  degradado: boolean;
  mensaje: string;
}
