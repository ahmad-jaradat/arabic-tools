export interface FixOptions {
  /** Keep tashkeel (harakat). Many apps place it badly; off by default. */
  keepMarks?: boolean;
}

/** Joined letter forms in left-to-right drawing order, for apps that draw letters one by one from the left. */
export function fix(text: string, options?: FixOptions): string;

/** Undo fix(): back to normal Arabic that can be searched and edited. */
export function unfix(text: string): string;

/** Joined letter forms only, still in reading order, for engines that do right-to-left layout but do not join letters. */
export function shape(text: string, options?: FixOptions): string;
