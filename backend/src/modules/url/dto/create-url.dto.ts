import { IsUrl, IsNotEmpty, MaxLength, Matches } from 'class-validator';

export class CreateUrlDto {
  @IsNotEmpty({ message: "L'URL est requise" })
  @IsUrl(
    { protocols: ['http', 'https'] },
    { message: "L'URL doit être valide et commencer par http:// ou https://" },
  )
  @MaxLength(2048, { message: "L'URL ne doit pas dépasser 2048 caractères" })
  originalUrl: string;
}
