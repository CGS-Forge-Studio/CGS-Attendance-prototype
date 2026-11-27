import { IsNumber, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';

export class UpsertAcademicRecordDto {
  @IsString()
  @MinLength(1)
  term!: string;

  @IsString()
  @MinLength(1)
  subject!: string;

  @IsNumber()
  @Min(0)
  marks!: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(1000)
  maxMarks?: number;

  @IsOptional()
  @IsString()
  grade?: string;

  @IsOptional()
  @IsString()
  remarks?: string;
}
