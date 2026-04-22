import { Injectable, ConflictException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UrlRepository } from './url.repository';
import { Url } from './entities/url.entity';
import { CreateUrlDto } from './dto/create-url.dto';
import { UrlResponseDto } from './dto/url-response.dto';

@Injectable()
export class UrlService {
  private readonly baseUrl: string;
  private readonly characters =
    'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

  constructor(
    private readonly urlRepository: UrlRepository,
    private readonly configService: ConfigService,
  ) {
    this.baseUrl =
      this.configService.get<string>('BASE_URL') || 'http://localhost:3001';
  }

  async createShortUrl(createUrlDto: CreateUrlDto): Promise<UrlResponseDto> {
    const { originalUrl } = createUrlDto;

    // Vérifier si l'URL existe déjà (déduplication)
    const existingUrl = await this.urlRepository.findByOriginalUrl(originalUrl);
    if (existingUrl) {
      return this.mapToResponseDto(existingUrl);
    }

    // Générer un short code unique
    const shortCode = await this.generateUniqueShortCode();

    // Créer l'URL
    const url = await this.urlRepository.create({
      originalUrl,
      shortCode,
    });

    return this.mapToResponseDto(url);
  }

  async getOriginalUrl(shortCode: string): Promise<string | null> {
    const url = await this.urlRepository.findByShortCode(shortCode);

    if (!url) {
      return null;
    }

    // Incrémenter le compteur de clics en arrière-plan
    await this.urlRepository.incrementClickCount(url.id);

    return url.originalUrl;
  }

  private async generateUniqueShortCode(): Promise<string> {
    const codeLength = 6;
    let shortCode: string;
    let exists = true;
    let attempts = 0;
    const maxAttempts = 10;

    do {
      shortCode = this.generateRandomCode(codeLength);
      exists = await this.urlRepository.shortCodeExists(shortCode);
      attempts++;
    } while (exists && attempts < maxAttempts);

    if (exists) {
      throw new ConflictException('Impossible de générer un code unique');
    }

    return shortCode;
  }

  private generateRandomCode(length: number): string {
    let result = '';
    const charactersLength = this.characters.length;

    for (let i = 0; i < length; i++) {
      result += this.characters.charAt(
        Math.floor(Math.random() * charactersLength),
      );
    }

    return result;
  }

  private mapToResponseDto(url: Url): UrlResponseDto {
    return {
      shortUrl: `${this.baseUrl}/${url.shortCode}`,
      originalUrl: url.originalUrl,
      shortCode: url.shortCode,
      createdAt: url.createdAt,
      clickCount: url.clickCount,
    };
  }
}
