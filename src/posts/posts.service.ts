import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Post, PostDocument } from './schemas/post.schema';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@Injectable()
export class PostsService {
  constructor(@InjectModel(Post.name) private postModel: Model<PostDocument>) {}

  async create(createPostDto: CreatePostDto, authorId: string): Promise<Post> {
    const createdPost = new this.postModel({
      ...createPostDto,
      authorId: new Types.ObjectId(authorId),
    });
    return createdPost.save();
  }

  async findAll(): Promise<Post[]> {
    return this.postModel.find().populate('authorId', 'username').exec();
  }

  async findOne(id: string): Promise<Post> {
    const post = await this.postModel
      .findById(id)
      .populate('authorId', 'username')
      .exec();
    if (!post) {
      throw new NotFoundException('Post not found!');
    }
    return post;
  }

  async update(
    id: string,
    updatePostDto: UpdatePostDto,
    userId: string,
  ): Promise<Post> {
    const post = await this.postModel.findById(id).exec();
    if (!post) {
      throw new NotFoundException('Post not found!');
    }

    if (post.authorId.toString() !== userId) {
      throw new ForbiddenException('You can only update your own posts.');
    }

    Object.assign(post, updatePostDto);
    return post.save();
  }

  async remove(id: string, userId: string) {
    const post = await this.postModel.findById(id);
    if (!post) {
      throw new NotFoundException('Post not found!');
    }
    if (post.authorId.toString() !== userId)
      throw new ForbiddenException('You can only delete your own posts.');
    return this.postModel.deleteOne({ _id: id }).exec();
  }
}
