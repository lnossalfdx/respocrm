import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: React.ReactNode;
}

interface RippleType {
  id: number;
  x: number;
  y: number;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  onClick,
  children,
  className = '',
  ...rest
}) => {
  const [ripples, setRipples] = useState<RippleType[]>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || loading) return;

    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();

    setRipples((prev) => [...prev, { id, x, y }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 600);

    onClick?.(e);
  };

  const baseStyles: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 600,
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    border: 'none',
    borderRadius: '10px',
    position: 'relative',
    overflow: 'hidden',
    transition: 'all 0.2s ease',
    userSelect: 'none',
    whiteSpace: 'nowrap',
  };

  const variantStyles: Record<string, React.CSSProperties> = {
    primary: {
      background: 'linear-gradient(135deg, #1E782A, #22c55e)',
      color: 'white',
      boxShadow: '0 0 0 rgba(34,197,94,0)',
    },
    secondary: {
      background: 'rgba(18, 18, 31, 0.8)',
      color: '#e2e8f0',
      border: '1px solid rgba(30, 120, 42, 0.25)',
      backdropFilter: 'blur(10px)',
    },
    danger: {
      background: 'linear-gradient(135deg, #7f1d1d, #ef4444)',
      color: 'white',
    },
    ghost: {
      background: 'transparent',
      color: '#94a3b8',
      border: '1px solid rgba(255,255,255,0.08)',
    },
  };

  const sizeStyles: Record<string, React.CSSProperties> = {
    sm: { padding: '6px 14px', fontSize: '13px', height: '32px' },
    md: { padding: '10px 20px', fontSize: '14px', height: '40px' },
    lg: { padding: '13px 28px', fontSize: '16px', height: '48px' },
  };

  const combinedStyle: React.CSSProperties = {
    ...baseStyles,
    ...variantStyles[variant],
    ...sizeStyles[size],
  };

  return (
    <motion.button
      style={combinedStyle}
      className={className}
      onClick={handleClick}
      disabled={disabled || loading}
      whileHover={
        !disabled && !loading
          ? variant === 'primary'
            ? { scale: 1.02, boxShadow: '0 0 20px rgba(34,197,94,0.4), 0 4px 15px rgba(34,197,94,0.2)' }
            : { scale: 1.01 }
          : {}
      }
      whileTap={!disabled && !loading ? { scale: 0.97 } : {}}
      {...(rest as React.ComponentProps<typeof motion.button>)}
    >
      {/* Ripple effects */}
      <AnimatePresence>
        {ripples.map((ripple) => (
          <motion.span
            key={ripple.id}
            initial={{ width: 0, height: 0, opacity: 0.4, x: ripple.x, y: ripple.y }}
            animate={{ width: 300, height: 300, opacity: 0, x: ripple.x - 150, y: ripple.y - 150 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.3)',
              pointerEvents: 'none',
              transform: 'translate(-50%, -50%)',
            }}
          />
        ))}
      </AnimatePresence>

      {loading ? (
        <>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          >
            <Loader2 size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} />
          </motion.div>
          <span>Carregando...</span>
        </>
      ) : (
        children
      )}
    </motion.button>
  );
};

export default Button;
