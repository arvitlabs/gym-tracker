import { FirstPlanController } from './features/onboarding/first-plan.controller';
import { FirstPlanRepository } from './features/onboarding/persistence/first-plan.repository';
import { AccountModule } from './features/account/account.module';
import { DatabaseModule } from './infrastructure/database/database.module';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    AccountModule,
  ],
  providers: [FirstPlanRepository],
  controllers: [HealthController, FirstPlanController],
})
export class AppModule {}
