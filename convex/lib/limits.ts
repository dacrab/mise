export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGE_BYTES_LABEL = `${MAX_IMAGE_BYTES / (1024 * 1024)}MB`;
export const IMAGE_SIZE_ERROR = `Image must be under ${MAX_IMAGE_BYTES_LABEL}`;

export const IMAGE_CONTENT_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"] as const;
