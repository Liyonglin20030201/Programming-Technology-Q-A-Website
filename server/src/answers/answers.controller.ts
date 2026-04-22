import { Controller, Get, Post, Body, Param, UseGuards, Request, Query, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { AnswersService } from './answers.service';
import { CreateAnswerDto } from './dto/create-answer.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('answers')
export class AnswersController {
  constructor(private readonly answersService: AnswersService) {}

  @Get('question/:questionId')
  findByQuestionId(
    @Param('questionId') questionId: string,
    @Query('page', new DefaultValuePipe(undefined), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(undefined), ParseIntPipe) limit?: number,
  ) {
    return this.answersService.findByQuestionId(+questionId, page, limit);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() createAnswerDto: CreateAnswerDto, @Request() req) {
    return this.answersService.create(createAnswerDto, req.user.userId);
  }

  @Post(':id/accept')
  @UseGuards(JwtAuthGuard)
  acceptAnswer(@Param('id') id: string, @Request() req) {
    return this.answersService.acceptAnswer(+id, req.user.userId);
  }
}
