import { Transform } from 'class-transformer';
import { IsEmail, IsInt, IsNumber, IsString, Length, Max, Min } from 'class-validator';

export class CreateProductDto {
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(2, 80)
  name!: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  price!: number;

  @IsString()
  @Length(3, 200)
  image!: string;

  @IsString()
  @Length(2, 50)
  category!: string;

  @IsString()
  @Length(2, 200)
  description!: string;
}

export class AddToCartDto {
  @IsInt()
  @Min(1)
  productId!: number;

  @IsInt()
  @Min(1)
  @Max(99)
  quantity!: number;
}

export class UpdateCartDto {
  @IsInt()
  @Min(0)
  @Max(99)
  quantity!: number;
}

export class CheckoutDto {
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(2, 120)
  fullName!: string;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  email!: string;

  @IsString()
  @Length(5, 40)
  phone!: string;

  @IsString()
  @Length(4, 200)
  address!: string;

  @IsString()
  @Length(2, 80)
  city!: string;

  @IsString()
  @Length(2, 20)
  postalCode!: string;
}

export class CreateReviewDto {
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(1, 1000)
  comment!: string;
}
