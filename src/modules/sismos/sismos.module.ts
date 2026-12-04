import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { SismosController } from './sismos.controller';
import { SismosService } from './sismos.service';
import { SismoMapper } from './mapper/sismo.mapper';

@Module({
  imports: [HttpModule],
  controllers: [SismosController],
  providers: [SismosService, SismoMapper],
})
export class SismosModule {}
