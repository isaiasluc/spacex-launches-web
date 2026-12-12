/** Fora dos componentes: o Fast Refresh do Vite só funciona em arquivos que exportam apenas componentes. */
export type ButtonVariant = 'primary' | 'secondary' | 'link';

/** Classes por variante, compartilhadas com o ButtonLink para os dois terem a mesma aparência. */
export const BUTTON_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'inline-flex min-h-11 items-center justify-center rounded-[10px] bg-primary px-[22px] py-[13px] text-[15px] font-semibold text-on-primary no-underline transition-colors hover:bg-primary-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60',
  secondary:
    'inline-flex min-h-11 items-center justify-center rounded-[10px] border border-line bg-surface px-[18px] py-[11px] text-[15px] font-semibold text-ink transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60',
  link: 'inline-flex min-h-11 items-center bg-transparent p-0 text-sm font-semibold text-primary underline-offset-4 hover:text-primary-strong hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
};
