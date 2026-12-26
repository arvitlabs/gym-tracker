import { Controller, Get, Headers, Header } from '@nestjs/common';
import { AccountService } from '../account/account.service';
import { ActivePlanService } from './active-plan.service';

@Controller('plans/active')
export class ActivePlanController {
  constructor(
    private readonly accounts: AccountService,
    private readonly activePlan: ActivePlanService,
  ) {}
  @Get('week')
  @Header('Cache-Control', 'no-store')
  async getWeek(@Headers('authorization') header = '') {
    const { userId } = await this.accounts.authenticatedAccount(
      header.startsWith('Bearer ') ? header.slice(7) : '',
    );
    return this.activePlan.getWeek(userId);
  }
}
