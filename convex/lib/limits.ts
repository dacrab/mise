export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGE_BYTES_LABEL = `${MAX_IMAGE_BYTES / (1024 * 1024)}MB`;
export const IMAGE_SIZE_ERROR = `Image must be under ${MAX_IMAGE_BYTES_LABEL}`;

export const IMAGE_CONTENT_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"] as const;

export const MAX_TITLE_LENGTH = 200;
export const MAX_NAME_LENGTH = 80;
export const MAX_BIO_LENGTH = 160;
export const MIN_MINUTES = 0;
export const MAX_MINUTES = 24 * 60;
export const MIN_SERVINGS = 1;
export const MAX_SERVINGS = 100;

export const RATE_LIMIT_ACTIONS = ["recipe:create", "recipe:update", "bookmark:toggle", "upload:generate"] as const;

export type RateLimitAction = (typeof RATE_LIMIT_ACTIONS)[number];
