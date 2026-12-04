import { IsInt, IsPositive } from 'class-validator';

export class PresentDto {
  @IsInt()
  @IsPositive()
  targetId: number;

  @IsInt()
  @IsPositive()
  amount: number;
}