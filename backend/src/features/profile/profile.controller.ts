import {
  Body,
  Controller,
  Get,
  Header,
  Headers,
  HttpCode,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AccountService } from '../account/account.service';
import { BrowserRequestGuard } from '../account/guards/browser-request.guard';
import { ProfileDetailsDto } from './dto/profile-details.dto';
import { ProfileService } from './profile.service';

@Controller('profile')
export class ProfileController {
  constructor(
    private readonly accounts: AccountService,
    private readonly profiles: ProfileService,
  ) {}

  private async userId(header: string) {
    const { userId } = await this.accounts.authenticatedAccount(
      header.startsWith('Bearer ') ? header.slice(7) : '',
    );
    return userId;
  }

  @Get()
  @Header('Cache-Control', 'no-store')
  async read(@Headers('authorization') header = '') {
    return this.profiles.read(await this.userId(header));
  }

  @Post()
  @UseGuards(BrowserRequestGuard)
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async update(
    @Headers('authorization') header = '',
    @Body() details: ProfileDetailsDto,
  ) {
    return this.profiles.update(await this.userId(header), details);
  }
}
