// ponytail: plain join, no tailwind-merge. Add twMerge if conflicting classes start to bite.
export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
