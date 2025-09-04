import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post as HttpPost,
  UseGuards,
  Query,
} from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostsService } from './posts.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { GetUser } from 'src/common/decorators/get-user.decorator';

@Controller('posts')
export class PostsController {
  constructor(private readonly posts: PostsService) {}

  @Get()
  async getPosts(@Query('page') page: number, @Query('limit') limit: number) {
    return this.posts.findAllPosts(page, limit);
  }

  @Get(':id')
  async getPost(@Param('id') id: string) {
    return this.posts.findOnePost(id);
  }

  @UseGuards(JwtAuthGuard)
  @HttpPost()
  async create(@Body() dto: CreatePostDto, @GetUser('userId') userId: string) {
    return this.posts.createPost(dto, userId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdatePostDto,
    @GetUser('userId') userId: string,
  ) {
    return this.posts.editPost(id, dto, userId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string, @GetUser('userId') userId: string) {
    return this.posts.deletePost(id, userId);
  }
}
