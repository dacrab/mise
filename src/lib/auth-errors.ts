function errorCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return undefined;
  if ("code" in error && typeof error.code === "string") return error.code;
  if ("errors" in error && Array.isArray(error.errors)) {
    for (const entry of error.errors) {
      if (entry && typeof entry === "object" && "code" in entry && typeof entry.code === "string") return entry.code;
    }
  }
  return undefined;
}

export function mapAuthError(messages: Record<string, string>, error: unknown): string {
  const code = errorCode(error);
  const mapped = code ? messages[code] : undefined;
  if (mapped) return mapped;

  const message = error instanceof Error ? error.message : "";
  const match = Object.entries(messages).find(([key]) => key !== "default" && message.includes(key));
  return match?.[1] ?? messages["default"] ?? "An error occurred";
}
