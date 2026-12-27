/** Preview only: which header/home variant to build (READ_VARIANT=a|b). Removed once Thorben has chosen. */
export const READ_VARIANT: 'a' | 'b' = process.env.READ_VARIANT === 'b' ? 'b' : 'a';
