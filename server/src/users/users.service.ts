import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({
      select: ['id', 'username', 'email', 'avatar', 'questionCount', 'answerCount', 'acceptedAnswerCount', 'createdAt'],
    });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      select: ['id', 'username', 'email', 'avatar', 'questionCount', 'answerCount', 'acceptedAnswerCount', 'createdAt'],
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async findByUsername(username: string): Promise<User | undefined> {
    return this.usersRepository.findOne({ where: { username } });
  }

  async findByEmail(email: string): Promise<User | undefined> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async create(username: string, email: string, password: string): Promise<User> {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = this.usersRepository.create({
      username,
      email,
      password: hashedPassword,
    });
    return this.usersRepository.save(user);
  }

  async incrementQuestionCount(userId: number): Promise<void> {
    await this.usersRepository.increment({ id: userId }, 'questionCount', 1);
  }

  async incrementAnswerCount(userId: number): Promise<void> {
    await this.usersRepository.increment({ id: userId }, 'answerCount', 1);
  }

  async incrementAcceptedAnswerCount(userId: number): Promise<void> {
    await this.usersRepository.increment({ id: userId }, 'acceptedAnswerCount', 1);
  }
}
