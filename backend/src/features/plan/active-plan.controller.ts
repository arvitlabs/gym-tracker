import { ExerciseProgressionService } from './exercise-progression.service';
import {
  SaveProgressionDto,
  AdvanceExerciseDto,
} from './dto/exercise-progression.dto';
import { BrowserRequestGuard } from '../account/guards/browser-request.guard';
import { ResetPlanDto } from './dto/reset-plan.dto';
import { ReorderItemsDto } from './dto/reorder-items.dto';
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
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { AccountService } from '../account/account.service';
import { ActivePlanService } from './active-plan.service';

@Controller('plans/active')
export class ActivePlanController {
  constructor(
    private readonly accounts: AccountService,
    private readonly activePlan: ActivePlanService,
    private readonly progression: ExerciseProgressionService,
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

  @Get('items/:itemId')
  @Header('Cache-Control', 'no-store')
  async getExercise(
    @Headers('authorization') header = '',
    @Param('itemId', ParseUUIDPipe) itemId: string,
  ) {
    return this.activePlan.getExercise(await this.userId(header), itemId);
  }

  @Get('items/:itemId/progression')
  @Header('Cache-Control', 'no-store')
  async getProgression(
    @Headers('authorization') header = '',
    @Param('itemId', ParseUUIDPipe) itemId: string,
  ) {
    return this.progression.read(await this.userId(header), itemId);
  }

  @Post('items/:itemId/progression')
  @UseGuards(BrowserRequestGuard)
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async saveProgression(
    @Headers('authorization') header = '',
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() request: SaveProgressionDto,
  ) {
    return this.progression.save(await this.userId(header), itemId, request);
  }

  @Post('items/:itemId/advance')
  @UseGuards(BrowserRequestGuard)
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async advanceExercise(
    @Headers('authorization') header = '',
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() request: AdvanceExerciseDto,
  ) {
    return this.progression.advance(await this.userId(header), itemId, request);
  }

  @Post('reset')
  @UseGuards(BrowserRequestGuard)
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async reset(
    @Headers('authorization') header = '',
    @Body() request: ResetPlanDto,
  ) {
    return this.activePlan.reset(await this.userId(header), request);
  }

  @Post('week/reorder')
  @UseGuards(BrowserRequestGuard)
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async reorder(
    @Headers('authorization') header = '',
    @Body() request: ReorderItemsDto,
  ) {
    return this.activePlan.reorder(await this.userId(header), request);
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
