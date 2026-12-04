# bff-service — BFF Sismos Chile

Backend for Frontend en NestJS. Consume la API publica del Centro Sismologico
Nacional (via Gael Cloud) y entrega al cliente React un contrato limpio y reducido.

```
[ React + MUI  :5173 ]
        ↕  DTO Cliente
[ BFF NestJS   :3000 ]
        ↕  DTO Externo
[ api.gael.cloud (CSN) ]
```

## Integrante

| Nombre completo | Rol USM | Correo |
|---|---|---|
| Andrés Eduardo González Caneo | 202173019-2 | andres.gonzalezc@sansano.usm.cl |

## Ejecucion

```bash
npm install
npm run start:dev
```

Queda en `http://localhost:3000` con CORS habilitado.

## Endpoint

| Metodo | Ruta          | Respuesta |
|--------|---------------|-----------|
| GET    | `/api/sismos` | 200 con la lista transformada |

## Estructura

```
src/
├── main.ts                       puerto 3000 + CORS
├── app.module.ts
└── modules/sismos/
    ├── dto/
    │   ├── sismo-api.dto.ts      DTO externo (contrato crudo)
    │   └── sismo-client.dto.ts   DTO cliente + envoltorio de respuesta
    ├── mapper/
    │   └── sismo.mapper.ts       clase mapper pura
    ├── sismos.controller.ts      REST
    ├── sismos.service.ts         Axios + resiliencia y fallback
    └── sismos.module.ts
```

## Que hace el mapper

La API externa entrega esto:

```json
{ "Fecha": "2026-11-27 14:50:41", "Profundidad": "34", "Magnitud": "4.0",
  "RefGeografica": "33 km al O de Arauco", "FechaUpdate": "2026-11-27T15:45:00.450Z" }
```

El BFF entrega esto:

```json
{ "id": "2026-11-27-14-50-41-33-km-al-o-de-arauco",
  "referencia": "33 km al O de Arauco",
  "magnitud": 4, "profundidad": 34, "profundidadTexto": "34 km",
  "fechaIso": "2026-11-27T17:50:41.000Z", "fechaLegible": "27-11-2026 14:50",
  "hace": "hace un dia", "severidad": "Moderado",
  "color": "warning", "estrellas": 3 }
```

| Transformacion | Detalle |
|---|---|
| Normalizacion de claves | PascalCase → camelCase |
| Conversion de tipos | `Magnitud` y `Profundidad` llegan como string → number |
| Reduccion | se descarta `FechaUpdate`, metadata que la UI no usa |
| Identificador derivado | la API no entrega `id`; se deriva de fecha + referencia |
| Fechas | dayjs con huso `America/Santiago`: formato legible y tiempo transcurrido |
| Clasificacion | severidad Leve (< 4.0), Moderado (4.0–5.5), Fuerte (> 5.5) |
| Escala visual | magnitud Richter normalizada a 1–5 para el `Rating` de MUI |
| Color | `success` / `warning` / `error` para el `Chip` |

## Resiliencia

Ante timeout, 5xx o caida de la API externa, el servicio no colapsa ni propaga
la traza: captura la excepcion y devuelve una respuesta degradada con estructura
valida y `200 OK`.

```json
{ "sismos": [], "total": 0, "consultadoEn": "...",
  "degradado": true,
  "mensaje": "El servicio sismologico no esta disponible en este momento" }
```

El frontend lee el campo `degradado` y muestra un `Alert` de advertencia.

## Repositorio del frontend

https://github.com/andresgonzalezc-web/frontend-client
