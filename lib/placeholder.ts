/** Marks a value that is not known yet. The build accepts it, but warns. */
export const PLACEHOLDER = "[PLACEHOLDER]";
export const isPlaceholder = (value: string) => value === PLACEHOLDER;
