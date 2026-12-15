import { ConvexError } from "convex/values";
import { MAX_BIO_LENGTH, MAX_NAME_LENGTH } from "./limits";

export const USERNAME_PATTERN = /^[a-z0-9_]{3,32}$/;
export const USERNAME_RULE = "3-32 characters: lowercase letters, numbers, underscores";

export function assertProfileFields({ name, bio }: { name?: string; bio?: string }): void {
  if (name !== undefined) {
    if (!name.trim()) throw new ConvexError("Name cannot be empty");
    if (name.length > MAX_NAME_LENGTH) throw new ConvexError(`Name must be under ${MAX_NAME_LENGTH} characters`);
  }
  if (bio !== undefined && bio.length > MAX_BIO_LENGTH) {
    throw new ConvexError(`Bio must be under ${MAX_BIO_LENGTH} characters`);
  }
}
