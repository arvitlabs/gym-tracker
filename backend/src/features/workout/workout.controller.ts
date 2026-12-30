import {
  Body,
  Controller,
  Header,
  Headers,
  HttpCode,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AccountService } from '../account/account.service';
import { BrowserRequestGuard } from '../account/guards/browser-request.guard';
import { UploadWorkoutDto } from './dto/upload-workout.dto';
import { WorkoutService } from './workout.service';

@Controller('workouts')
export class WorkoutController {
  constructor(
    private readonly accounts: AccountService,
    private readonly workouts: WorkoutService,
  ) {}

  // A first upload and its retries return the same acknowledgment.
  @Post()
  @UseGuards(BrowserRequestGuard)
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async upload(
    @Headers('authorization') header = '',
    @Body() workout: UploadWorkoutDto,
  ) {
    const { userId } = await this.accounts.authenticatedAccount(
      header.startsWith('Bearer ') ? header.slice(7) : '',
    );
    return this.workouts.upload(userId, workout);
  }
}
