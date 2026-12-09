import 'dotenv/config';
import {z} from 'zod';

const envSchema = z.object ({
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    CORS_ORIGIN: z.string().min(1, 'CORS_ORIGIN is required'),
    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    const errors = parsed.error.issues.map (
        (issue) => `${issue.path.join('.')}: ${issue.message}`
    );
    console.error ('Invalid environment variables:\n', errors.join('\n'));
  process.exit(1);
}

export const env = parsed.data;
