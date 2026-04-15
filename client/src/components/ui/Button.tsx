import { clsx } from 'clsx';
import { Loader2 } from 'lucide-react';
import { forwardRef, ButtonHTMLAttributes, ReactElement } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'success' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: ReactElement;
  rightIcon?: ReactElement;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ 
    className, 
    variant = 'primary', 
    size = 'md', 
    isLoading, 
    leftIcon: LeftIcon, 
    rightIcon: RightIcon, 
    children, 
    disabled,
    ...props 
  }, ref) => {
    const variants = {
      primary: 'btn-primary',
      secondary: 'btn-secondary',
      ghost: 'btn-ghost',
      success: 'btn-success',
      danger: 'btn-danger',
    };

    const sizes = {
      sm: 'btn-sm',
      md: '',
      lg: 'btn-lg',
    };

    return (
      <button
        ref={ref}
        className={clsx('btn', variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
        ) : LeftIcon ? (
          <span className="mr-2">{LeftIcon}</span>
        ) : null}
        {children}
        {RightIcon && !isLoading && <span className="ml-2">{RightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
