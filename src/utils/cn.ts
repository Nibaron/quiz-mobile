import { twMerge } from 'tailwind-merge';

/**
 * Joins class names so that later ones win. Plain joining is not enough:
 * for "text-base text-2xl" the order in the generated styles would decide.
 */
export const cn = twMerge;
