import { Link, type LinkProps } from 'react-router';
import { BUTTON_CLASSES, type ButtonVariant } from '../Button';

export interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
}

/** Link de navegação com cara de botão (átomo). Para ações sem navegação, use Button. */
export function ButtonLink({ variant = 'primary', className = '', ...props }: ButtonLinkProps) {
  return <Link className={`${BUTTON_CLASSES[variant]} ${className}`} {...props} />;
}
