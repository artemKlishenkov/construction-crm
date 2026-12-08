
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Project } from './entities/project.entity';
import { Client } from '../clients/entities/client.entity';

import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,

    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
  ) {}

  async create(dto: CreateProjectDto): Promise<Project> {
    const client = await this.clientRepository.findOne({
      where: { id: dto.clientId },
    });

    if (!client) {
      throw new NotFoundException('Клиент не найден');
    }

    const project = this.projectRepository.create({
      name: dto.name,
      address: dto.address,
      status: dto.status,
      budget:
        dto.budget !== undefined ? String(dto.budget) : null,
      description: dto.description,
      clientId: dto.clientId,
    });

    return this.projectRepository.save(project);
  }

  async findAll(): Promise<Project[]> {
    return this.projectRepository.find({
      relations: { client: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Project> {
    const project = await this.projectRepository.findOne({
      where: { id },
      relations: { client: true },
    });

    if (!project) {
      throw new NotFoundException('Проект не найден');
    }

    return project;
  }

  async update(
    id: string,
    dto: UpdateProjectDto,
  ): Promise<Project> {
    const project = await this.findOne(id);

    if (dto.clientId) {
      const client = await this.clientRepository.findOne({
        where: { id: dto.clientId },
      });

      if (!client) {
        throw new NotFoundException('Клиент не найден');
      }
    }

    Object.assign(project, {
      ...dto,
      ...(dto.budget !== undefined
        ? { budget: String(dto.budget) }
        : {}),
    });

    return this.projectRepository.save(project);
  }

  async remove(id: string): Promise<{ message: string }> {
    const project = await this.findOne(id);

    await this.projectRepository.remove(project);

    return {
      message: 'Проект успешно удалён',
    };
  }
}
