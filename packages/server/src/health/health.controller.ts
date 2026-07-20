import { Controller, Get } from '@nestjs/common'
import { HealthCheck, HealthCheckService, PrismaHealthIndicator } from '@nestjs/terminus'
import { PrismaClient } from 'prisma/client'
import { HocuspocusService } from '../hocuspocus'

@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private prismaCheck: PrismaHealthIndicator,
    private prisma: PrismaClient,
    private hocuspocus: HocuspocusService,
  ) {}

  @Get('ready')
  @HealthCheck()
  readiness() {
    return this.health.check([() => this.prismaCheck.pingCheck('database', this.prisma)])
  }

  @Get('detail')
  @HealthCheck()
  detail() {
    return this.health.check([() => ({ hocuspocus: { status: 'up', ...this.hocuspocus.getStatus() } })])
  }
}
