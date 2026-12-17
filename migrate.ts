import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';

async function main() {
    const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL_UNPOOLED / DATABASE_URL belum di-set');

    console.log('Connecting to host:', new URL(url).host);

    const pool = new Pool({ connectionString: url, ssl: { rejectUnauthorized: false } });
    const db = drizzle(pool);

    await migrate(db, { migrationsFolder: './drizzle' });
    console.log('Migrations applied');
    await pool.end();
}

main().catch((err) => {
    console.error('MIGRATION ERROR:', err);
    process.exit(1);
});