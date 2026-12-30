import {
  Body,
  Controller,
  Get,
  Header,
  Headers,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AccountService } from '../account/account.service';
import { BrowserRequestGuard } from '../account/guards/browser-request.guard';
import { UploadWorkoutDto } from './dto/upload-workout.dto';
import { WorkoutHistoryQuery } from './dto/workout-history.dto';
import { WorkoutProgressQuery } from './dto/workout-progress.dto';
import { WorkoutProgressService } from './workout-progress.service';
import { WorkoutHistoryService } from './workout-history.service';
import { WorkoutService } from './workout.service';

@Controller('workouts')
export class WorkoutController {
  constructor(
    private readonly accounts: AccountService,
    private readonly workouts: WorkoutService,
    private readonly history: WorkoutHistoryService,
    private readonly progress: WorkoutProgressService,
  ) {}

  private async userId(header: string) {
    const { userId } = await this.accounts.authenticatedAccount(
      header.startsWith('Bearer ') ? header.slice(7) : '',
    );
    return userId;
  }

  @Get()
  @Header('Cache-Control', 'no-store')
  async list(
    @Headers('authorization') header = '',
    @Query() query: WorkoutHistoryQuery,
  ) {
    return this.history.list(await this.userId(header), query.before);
  }

  @Get('progress')
  @Header('Cache-Control', 'no-store')
  async readProgress(
    @Headers('authorization') header = '',
    @Query() query: WorkoutProgressQuery,
  ) {
    return this.progress.read(
      await this.userId(header),
      query.today,
      query.timeZone,
    );
  }

  @Get(':workoutId')
  @Header('Cache-Control', 'no-store')
  async find(
    @Headers('authorization') header = '',
    @Param('workoutId', ParseUUIDPipe) workoutId: string,
  ) {
    return this.history.find(await this.userId(header), workoutId);
  }

  // A first upload and its retries return the same acknowledgment.
  @Post()
  @UseGuards(BrowserRequestGuard)
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async upload(
    @Headers('authorization') header = '',
    @Body() workout: UploadWorkoutDto,
  ) {
    return this.workouts.upload(await this.userId(header), workout);
  }
}
