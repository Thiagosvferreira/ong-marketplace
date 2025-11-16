import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() createProductDto: CreateUserDto) {
    // CORRIGIDO: Chamando sem argumentos
    return this.usersService.create();
  }

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    // CORRIGIDO: Passando 'id' como string (sem o '+')
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    // CORRIGIDO: Passando 'id' como string e sem o DTO
    return this.usersService.update(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    // CORRIGIDO: Passando 'id' como string (sem o '+')
    return this.usersService.remove(id);
  }
}