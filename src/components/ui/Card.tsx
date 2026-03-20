import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  hover?: boolean;
  padding?: string;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  style = {},
  hover = true,
  padding = '20px',
  onClick,
}) => {
  return (
    <motion.div
      className={`glass-card ${className}`}
      onClick={onClick}
      style={{
        borderRadius: '14px',
        padding,
        cursor: onClick ? 'pointer' : 'default',
        ...style,
      }}
      whileHover={
        hover
          ? {
              borderColor: 'rgba(30, 120, 42, 0.35)',
              boxShadow: '0 0 20px rgba(34,197,94,0.08), 0 4px 20px rgba(0,0,0,0.2)',
              y: onClick ? -2 : 0,
            }
          : {}
      }
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
};

export default Card;
