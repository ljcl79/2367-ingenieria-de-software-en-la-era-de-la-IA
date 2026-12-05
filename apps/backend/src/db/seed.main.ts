import { Logger } from '@nestjs/common';
import { createDatabase } from './create-database.js';
import { getDatabaseUrl } from './database-url.js';
import { seedDatabase } from './seed.js';

const logger = new Logger('Seed');
const url = getDatabaseUrl();
const db = createDatabase(url);
const created = await seedDatabase(db);
db.$client.close();
logger.log(
  created > 0
    ? `Created ${created} posts in ${url}`
    : `Posts already exist in ${url}; nothing to do`,
);
