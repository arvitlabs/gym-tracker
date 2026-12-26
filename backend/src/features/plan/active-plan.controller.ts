import { BrowserRequestGuard } from '../account/guards/browser-request.guard';
import { SwapDaysDto } from './dto/swap-days.dto';
import {
  Body,
  Controller,
  Get,
  Headers,
  Header,
  HttpCode,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AccountService } from '../account/account.service';
import { ActivePlanService } from './active-plan.service';

@Controller('plans/active')
export class ActivePlanController {
  constructor(
    private readonly accounts: AccountService,
    private readonly activePlan: ActivePlanService,
  ) {}
  private async userId(header: string) {
    const { userId } = await this.accounts.authenticatedAccount(
      header.startsWith('Bearer ') ? header.slice(7) : '',
    );
    return userId;
  }
  @Get('week')
  @Header('Cache-Control', 'no-store')
  async getWeek(
    @Headers('authorization') header = '',
    @Query('schedule') schedule?: string,
  ) {
    const week = await this.activePlan.getWeek(await this.userId(header));
    return schedule === 'true' ? week : week.days;
  }

  @Post('week/swap')
  @UseGuards(BrowserRequestGuard)
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async swap(
    @Headers('authorization') header = '',
    @Body() request: SwapDaysDto,
  ) {
    return this.activePlan.swap(await this.userId(header), request);
  }
}
