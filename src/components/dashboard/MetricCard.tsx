import React, { useEffect, useRef } from 'react';
import { motion, useMotionValue, animate } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  icon: React.ReactNode;
  iconColor?: string;
  iconBg?: string;
  trend?: number;
  format?: 'number' | 'currency' | 'percent';
  delay?: number;
}

function formatValue(value: number, format: string, prefix: string, suffix: string): string {
  if (format === 'currency') {
    return (
      (prefix || 'R$\u00A0') +
      value.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) +
      (suffix || '')
    );
  }
  if (format === 'percent') {
    return (prefix || '') + value.toFixed(1) + (suffix || '%');
  }
  return (prefix || '') + value.toLocaleString('pt-BR') + (suffix || '');
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  prefix = '',
  suffix = '',
  icon,
  iconColor = '#22c55e',
  iconBg = 'rgba(34,197,94,0.12)',
  trend,
  format = 'number',
  delay = 0,
}) => {
  const displayRef = useRef<HTMLDivElement>(null);
  const motionValue = useMotionValue(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const controls = animate(motionValue, value, {
        duration: 1.5,
        ease: 'easeOut',
        onUpdate: (v) => {
          if (displayRef.current) {
            displayRef.current.textContent = formatValue(Math.round(v), format, prefix, suffix);
          }
        },
      });
      return () => controls.stop();
    }, delay * 1000);

    return () => clearTimeout(timeout);
  }, [value, format, prefix, suffix, delay, motionValue]);

  const trendPositive = trend !== undefined && trend >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      whileHover={{
        y: -3,
        boxShadow: '0 0 25px rgba(34,197,94,0.1), 0 8px 30px rgba(0,0,0,0.2)',
        borderColor: 'rgba(30, 120, 42, 0.35)',
      }}
      style={{
        background: 'rgba(18, 18, 31, 0.8)',
        border: '1px solid rgba(30, 120, 42, 0.12)',
        borderRadius: '16px',
        padding: '22px',
        cursor: 'default',
        transition: 'border-color 0.3s, box-shadow 0.3s',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: iconBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: iconColor,
          }}
        >
          {icon}
        </div>

        {trend !== undefined && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '12px',
              fontWeight: 600,
              color: trendPositive ? '#22c55e' : '#f87171',
              background: trendPositive ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
              padding: '3px 8px',
              borderRadius: '6px',
            }}
          >
            {trendPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(trend).toFixed(1)}%
          </div>
        )}
      </div>

      <div
        ref={displayRef}
        style={{
          fontSize: '26px',
          fontWeight: 700,
          color: '#e2e8f0',
          fontFamily: "'JetBrains Mono', monospace",
          marginBottom: '6px',
          letterSpacing: '-0.02em',
        }}
      >
        {formatValue(0, format, prefix, suffix)}
      </div>

      <div
        style={{
          fontSize: '13px',
          color: '#64748b',
          fontWeight: 500,
        }}
      >
        {label}
      </div>
    </motion.div>
  );
};

export default MetricCard;
