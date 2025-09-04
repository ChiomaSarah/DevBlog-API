import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { UsersService } from '../src/users/users.service';
import { PostsService } from '../src/posts/posts.service';
import * as bcrypt from 'bcryptjs';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const usersService = app.get(UsersService);
  const postsService = app.get(PostsService);

  // Create a seed user.
  const hashedPassword = await bcrypt.hash('password123', 10);
  const user = await usersService.create({
    username: 'seed-user',
    password: hashedPassword,
  });

  console.log('Created seed user:', user.username);

  // Create some sample posts.
  const posts = await Promise.all([
    postsService.createPost(
      {
        title: 'Getting Started with NestJS',
        content:
          'NestJS is a progressive Node.js framework for building efficient, reliable and scalable server-side applications.',
      },
      user._id.toString(),
    ),
    postsService.createPost(
      {
        title: 'Understanding MongoDB with Mongoose',
        content:
          'Mongoose provides a straight-forward, schema-based solution to model your application data.',
      },
      user._id.toString(),
    ),
    postsService.createPost(
      {
        title: 'Authentication in NestJS using JWT',
        content:
          'JSON Web Tokens are an open, industry standard RFC 7519 method for representing claims securely between two parties.',
      },
      user._id.toString(),
    ),
  ]);

  console.log(`Created ${posts.length} sample posts`);

  await app.close();
}

bootstrap().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
