import { IsString, MinLength } from 'class-validator';

export class CreateVaultItemDto {
  @IsString()
  @MinLength(1)
  title!: string;

  @IsString()
  @MinLength(1)
  provider!: string;

  @IsString()
  @MinLength(1)
  url!: string;

  @IsString()
  @MinLength(1)
  itemType!: string;
}
