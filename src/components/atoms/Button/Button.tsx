import type { ButtonHTMLAttributes } from 'react';
import { BUTTON_CLASSES, type ButtonVariant } from './buttonStyles';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

/** Botão (átomo). `type="button"` por padrão, para não enviar formulários sem querer. */
export function Button({ variant = 'primary', className = '', type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={`${BUTTON_CLASSES[variant]} cursor-pointer ${className}`} {...props} />;
}
