import {
  IsString,
  IsEmail,
  MaxLength,
} from 'class-validator';

export class CreateUserDto {

    @IsString()
    @MaxLength(100)
    name: string;

    @IsEmail()
    email: string;

    @IsString()
    phone: number;

    @IsString()
    password: string;
}
