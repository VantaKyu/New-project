import * as Joi from 'joi';

const envSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  PORT: Joi.number().port().default(3000),
  API_PREFIX: Joi.string().default('api/v1'),
  APP_CORS_ORIGIN: Joi.string().default('*'),
  SWAGGER_ENABLED: Joi.string().valid('true', 'false').default('true'),
  DATABASE_URL: Joi.string().uri({ scheme: ['postgresql', 'postgres'] }).required(),
  JWT_ACCESS_SECRET: Joi.string().min(16).required(),
  JWT_ACCESS_EXPIRES_IN: Joi.string().required(),
  JWT_REFRESH_SECRET: Joi.string().min(16).required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string().required(),
  SEED_OWNER_EMAIL: Joi.string().email().optional(),
  SEED_OWNER_PASSWORD: Joi.string().min(8).optional(),
  SEED_CLINIC_NAME: Joi.string().optional(),
  SEED_CLINIC_SLUG: Joi.string().optional(),
});

export function validateEnv(config: Record<string, unknown>) {
  const { error, value } = envSchema.validate(config, {
    abortEarly: false,
    allowUnknown: true,
  });

  if (error) {
    throw new Error(`Environment validation failed: ${error.message}`);
  }

  return value;
}
