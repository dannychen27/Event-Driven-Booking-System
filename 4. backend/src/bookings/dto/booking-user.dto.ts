import { IsDefined, IsInt, Min } from 'class-validator';

export class BookingUserDto {
  @IsDefined()
  @IsInt()
  @Min(1)
  user_id!: number;
}
