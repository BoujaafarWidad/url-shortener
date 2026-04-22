import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Url } from './entities/url.entity';

@Injectable()
export class UrlRepository {
  constructor(
    @InjectRepository(Url)
    private readonly repository: Repository<Url>,
  ) {}

  async findByShortCode(shortCode: string): Promise<Url | null> {
    return this.repository.findOne({ where: { shortCode } });
  }

  async findByOriginalUrl(originalUrl: string): Promise<Url | null> {
    return this.repository.findOne({ where: { originalUrl } });
  }

  async create(urlData: Partial<Url>): Promise<Url> {
    const url = this.repository.create(urlData);
    return this.repository.save(url);
  }

  async incrementClickCount(id: number): Promise<void> {
    await this.repository.increment({ id }, 'clickCount', 1);
    await this.repository.update({ id }, { lastAccessed: new Date() });
  }

  async shortCodeExists(shortCode: string): Promise<boolean> {
    const count = await this.repository.count({ where: { shortCode } });
    return count > 0;
  }
}
