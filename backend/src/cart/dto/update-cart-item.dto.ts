import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateCartItemDto {
  @ApiProperty({ example: 3, description: 'New quantity' })
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  quantity: number;
}