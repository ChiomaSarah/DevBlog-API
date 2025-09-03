import 'reflect-metadata';
import mongoose from 'mongoose';
import * as bcrypt from 'bcryptjs';

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error('Set MONGODB_URI in .env');
  process.exit(1);
}

async function run() {
  await mongoose.connect(MONGODB_URI!);
  console.log('Connected');

  const db = mongoose.connection.db;

  if (!db) {
    throw new Error('Database connection is not available.');
  }
  const users = db.collection('users');
  const posts = db.collection('posts');

  // clear collections.
  await users.deleteMany({});
  await posts.deleteMany({});

  const salt = await bcrypt.genSalt(10);
  const hashed = await bcrypt.hash('password123', salt);

  const user = await users.insertOne({
    username: 'testuser',
    password: hashed,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  const userId = user.insertedId;

  await posts.insertMany([
    {
      title: 'Welcome to Dev-Blog',
      content: 'This is the first post.',
      author: userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      title: 'Second Post',
      content: 'Another entry to show listing.',
      author: userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);

  console.log('Seeded: user testuser / password password123');
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
