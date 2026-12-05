import { Logger, Module } from '@nestjs/common';
import { DrizzleModule } from '@nestjs/drizzle';
import { createDatabase } from './create-database.js';
import { getDatabaseUrl } from './database-url.js';

@Module({
  imports: [
    DrizzleModule.forRootAsync({
      useFactory: () => {
        const url = getDatabaseUrl();
        new Logger('Database').log(`SQLite database: ${url}`);
        return { db: createDatabase(url) };
      },
    }),
  ],
})
export class DatabaseModule {}
