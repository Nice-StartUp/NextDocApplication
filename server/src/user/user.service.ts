import { ConflictException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm/browser/repository/Repository.js';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt'

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) { }


  async create(createUserDto: CreateUserDto): Promise<User> {
    const { password, ...rest } = createUserDto;

    const user = this.usersRepository.create({
      ...rest,
      passwordHash: await bcrypt.hash(password, 10),
    });

    try {
      return await this.usersRepository.save(user);
    } catch (error) {
      if (this.isDuplicateKey(error)) {
        throw new ConflictException('Email already in use');
      }
      throw error;
    }
  }

  findAll() {
    return `This action returns all user`;
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }

  private isDuplicateKey(error: any): boolean {
    const code = error?.driverError?.code ?? error?.code;
    return code === '23505' || code === 'ER_DUP_ENTRY' || code === 11000;
  }
}
