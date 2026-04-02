import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

// This is used for TypeORM CLI (migrations etc.)
export default new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT!, 10) || 3306,
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '11223344',
  database: process.env.DB_NAME || 'ecommerce_db',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: true, // dev mode - auto creates tables
  logging: true,     // MySQL queries terminal eke pennaawa
});