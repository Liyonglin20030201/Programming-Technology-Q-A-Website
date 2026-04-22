import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, In } from 'typeorm';
import { Question } from './question.entity';
import { CreateQuestionDto } from './dto/create-question.dto';
import { Tag } from '../tags/tag.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class QuestionsService {
  constructor(
    @InjectRepository(Question)
    private questionsRepository: Repository<Question>,
    @InjectRepository(Tag)
    private tagsRepository: Repository<Tag>,
    private usersService: UsersService,
  ) {}

  async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
    tag?: string,
  ): Promise<{ data: Question[]; total: number; page: number; limit: number }> {
    const queryBuilder = this.questionsRepository.createQueryBuilder('question');
    
    queryBuilder
      .leftJoinAndSelect('question.user', 'user')
      .leftJoinAndSelect('question.tags', 'tag')
      .orderBy('question.createdAt', 'DESC');

    if (search) {
      queryBuilder.andWhere(
        '(question.title LIKE :search OR question.content LIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (tag) {
      queryBuilder.andWhere('tag.name = :tag', { tag });
    }

    const [data, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit };
  }

  async findOne(id: number): Promise<Question> {
    const question = await this.questionsRepository.findOne({
      where: { id },
    });
    if (!question) {
      throw new NotFoundException(`Question with ID ${id} not found`);
    }
    
    await this.questionsRepository.increment({ id }, 'viewCount', 1);
    
    return question;
  }

  async create(
    createQuestionDto: CreateQuestionDto,
    userId: number,
  ): Promise<Question> {
    const tags = await this.findOrCreateTags(createQuestionDto.tags);
    
    const question = this.questionsRepository.create({
      title: createQuestionDto.title,
      content: createQuestionDto.content,
      userId,
      tags,
    });

    const savedQuestion = await this.questionsRepository.save(question);
    await this.usersService.incrementQuestionCount(userId);
    
    for (const tag of tags) {
      await this.tagsRepository.increment({ id: tag.id }, 'questionCount', 1);
    }

    return savedQuestion;
  }

  async incrementAnswerCount(questionId: number): Promise<void> {
    await this.questionsRepository.increment({ id: questionId }, 'answerCount', 1);
  }

  async isQuestionOwner(questionId: number, userId: number): Promise<boolean> {
    const question = await this.questionsRepository.findOne({
      where: { id: questionId },
    });
    return question?.userId === userId;
  }

  private async findOrCreateTags(tagNames: string[]): Promise<Tag[]> {
    const tags: Tag[] = [];
    
    for (const name of tagNames) {
      let tag = await this.tagsRepository.findOne({ where: { name } });
      if (!tag) {
        tag = this.tagsRepository.create({ name });
        tag = await this.tagsRepository.save(tag);
      }
      tags.push(tag);
    }
    
    return tags;
  }
}
