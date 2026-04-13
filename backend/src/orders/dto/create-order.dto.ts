import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateOrderDto {
  @ApiProperty({
    example: '123 Main Street, Colombo 03, Sri Lanka',
    description: 'Shipping address',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  shippingAddress: string;
}