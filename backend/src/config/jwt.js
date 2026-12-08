const DEVELOPMENT_JWT_SECRET = "jalaraksha-development-only-secret";

export const getJwtSecret = () => {
  const configuredSecret = process.env.JWT_SECRET;

  if (process.env.NODE_ENV === "production") {
    if (!configuredSecret || configuredSecret === DEVELOPMENT_JWT_SECRET) {
      throw new Error("A unique JWT_SECRET is required in production.");
    }

    return configuredSecret;
  }

  return configuredSecret || DEVELOPMENT_JWT_SECRET;
};
