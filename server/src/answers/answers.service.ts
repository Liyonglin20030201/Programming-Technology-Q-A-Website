import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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
  ) {}

  async findByQuestionId(questionId: number): Promise<Answer[]> {
    return this.answersRepository.find({
      where: { questionId },
      order: {
        isAccepted: 'DESC',
        createdAt: 'ASC',
      },
    });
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
    const answer = await this.answersRepository.findOne({
      where: { id: answerId },
    });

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

    const existingAcceptedAnswer = await this.answersRepository.findOne({
      where: { questionId: answer.questionId, isAccepted: true },
    });

    if (existingAcceptedAnswer) {
      throw new ForbiddenException('This question already has an accepted answer');
    }

    answer.isAccepted = true;
    const updatedAnswer = await this.answersRepository.save(answer);
    await this.usersService.incrementAcceptedAnswerCount(answer.userId);

    return updatedAnswer;
  }
}
