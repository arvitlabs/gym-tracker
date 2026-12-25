import {
  Body,
  Controller,
  Get,
  Header,
  Headers,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AccountService } from '../account/account.service';
import { BrowserRequestGuard } from '../account/guards/browser-request.guard';
import { GeneratePlanDto } from './dto/generate-plan.dto';
import { FirstPlanRepository } from './persistence/first-plan.repository';

@Controller('onboarding/plan')
@UseGuards(BrowserRequestGuard)
export class FirstPlanController {
  constructor(
    private readonly accounts: AccountService,
    private readonly plans: FirstPlanRepository,
  ) {}
  private async userId(header = '') {
    return (
      await this.accounts.authenticatedAccount(
        header.startsWith('Bearer ') ? header.slice(7) : '',
      )
    ).userId;
  }
  @Post()
  @Header('Cache-Control', 'no-store')
  async generate(
    @Headers('authorization') header: string,
    @Body() input: GeneratePlanDto,
  ) {
    return this.plans.generate(await this.userId(header), input);
  }
  @Get()
  @Header('Cache-Control', 'no-store')
  async result(@Headers('authorization') header: string) {
    return this.plans.result(await this.userId(header));
  }
}
