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

  async createPost(
    createPostDto: CreatePostDto,
    authorId: string,
  ): Promise<Post> {
    const createdPost = new this.postModel({
      ...createPostDto,
      authorId: new Types.ObjectId(authorId),
    });
    return createdPost.save();
  }

  async findAllPosts(
    page = 1,
    limit = 10,
  ): Promise<{ posts: Post[]; total: number; page: number; pages: number }> {
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      this.postModel
        .find()
        .populate('authorId', 'username')
        .sort({ createdAt: -1 }) // Latest posts first.
        .skip(skip)
        .limit(limit)
        .exec(),
      this.postModel.countDocuments().exec(),
    ]);

    const pages = Math.ceil(total / limit);

    return { posts, total, page, pages };
  }

  async findOnePost(id: string): Promise<Post> {
    const post = await this.postModel
      .findById(id)
      .populate('authorId', 'username')
      .exec();
    if (!post) {
      throw new NotFoundException('Post not found!');
    }
    return post;
  }

  async editPost(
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

  async deletePost(id: string, userId: string) {
    const post = await this.postModel.findById(id);
    if (!post) {
      throw new NotFoundException('Post not found!');
    }
    if (post.authorId.toString() !== userId)
      throw new ForbiddenException('You can only delete your own posts.');
    return this.postModel.deleteOne({ _id: id }).exec();
  }
}
