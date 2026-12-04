import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { SismosService } from './sismos.service';
import { SismosRespuestaDto } from './dto/sismo-client.dto';

/**
 * Controlador REST expuesto al frontend.
 * Ruta final: GET /api/sismos
 */
@Controller('api/sismos')
export class SismosController {
  constructor(private readonly sismosService: SismosService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async listar(): Promise<SismosRespuestaDto> {
    return this.sismosService.obtenerSismos();
  }
}
