import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, EntityManager } from 'typeorm';
import { Answer } from './answer.entity';
import { CreateAnswerDto } from './dto/create-answer.dto';
import { QuestionsService } from '../questions/questions.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class AnswersService {
  constructor(
    @InjectRepository(Answer)
    private answersRepository: Repository<Answer>,
    private questionsService: QuestionsService,
    private usersService: UsersService,
    private dataSource: DataSource,
  ) {}

  async findByQuestionId(
    questionId: number,
    page?: number,
    limit?: number,
  ): Promise<Answer[] | { data: Answer[]; total: number; page: number; limit: number }> {
    const queryBuilder = this.answersRepository
      .createQueryBuilder('answer')
      .where('answer.questionId = :questionId', { questionId })
      .orderBy('answer.isAccepted', 'DESC')
      .addOrderBy('answer.createdAt', 'ASC');

    if (page && limit && limit > 0) {
      const [data, total] = await queryBuilder
        .skip((page - 1) * limit)
        .take(limit)
        .getManyAndCount();

      return {
        data,
        total,
        page,
        limit,
      };
    }

    return queryBuilder.getMany();
  }

  async create(
    createAnswerDto: CreateAnswerDto,
    userId: number,
  ): Promise<Answer> {
    const answer = this.answersRepository.create({
      content: createAnswerDto.content,
      questionId: createAnswerDto.questionId,
      userId,
    });

    const savedAnswer = await this.answersRepository.save(answer);
    await this.questionsService.incrementAnswerCount(createAnswerDto.questionId);
    await this.usersService.incrementAnswerCount(userId);

    return savedAnswer;
  }

  async acceptAnswer(answerId: number, userId: number): Promise<Answer> {
    return this.dataSource.transaction(async (manager: EntityManager) => {
      const answer = await manager
        .createQueryBuilder(Answer, 'answer')
        .setLock('pessimistic_write')
        .where('answer.id = :answerId', { answerId })
        .getOne();

      if (!answer) {
        throw new NotFoundException(`Answer with ID ${answerId} not found`);
      }

      const isQuestionOwner = await this.questionsService.isQuestionOwner(
        answer.questionId,
        userId,
      );

      if (!isQuestionOwner) {
        throw new ForbiddenException('Only the question owner can accept answers');
      }

      if (answer.isAccepted) {
        throw new ForbiddenException('This answer is already accepted');
      }

      const existingAcceptedAnswer = await manager
        .createQueryBuilder(Answer, 'answer')
        .setLock('pessimistic_write')
        .where('answer.questionId = :questionId', { questionId: answer.questionId })
        .andWhere('answer.isAccepted = true')
        .getOne();

      if (existingAcceptedAnswer) {
        throw new ForbiddenException('This question already has an accepted answer');
      }

      answer.isAccepted = true;
      const updatedAnswer = await manager.save(answer);
      await this.usersService.incrementAcceptedAnswerCount(answer.userId);

      return updatedAnswer;
    });
  }
}
