// Gardes pour les données reçues du client (toujours `unknown` au départ).
export const isNonEmptyString = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

export const isListOfNonEmptyStrings = (value: unknown): value is string[] => Array.isArray(value) && value.every((item: unknown) => isNonEmptyString(item));
