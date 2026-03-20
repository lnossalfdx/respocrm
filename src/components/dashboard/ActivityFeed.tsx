import React from 'react';
import { motion } from 'framer-motion';
import {
  UserPlus,
  ArrowRightLeft,
  FolderKanban,
  DollarSign,
  CalendarDays,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Activity } from '../../types';

interface ActivityFeedProps {
  activities: Activity[];
}

const activityConfig = {
  lead_created: {
    icon: <UserPlus size={14} />,
    color: '#22c55e',
    bg: 'rgba(34,197,94,0.12)',
  },
  lead_moved: {
    icon: <ArrowRightLeft size={14} />,
    color: '#60a5fa',
    bg: 'rgba(59,130,246,0.12)',
  },
  project_created: {
    icon: <FolderKanban size={14} />,
    color: '#c084fc',
    bg: 'rgba(168,85,247,0.12)',
  },
  payment_received: {
    icon: <DollarSign size={14} />,
    color: '#fbbf24',
    bg: 'rgba(234,179,8,0.12)',
  },
  appointment_created: {
    icon: <CalendarDays size={14} />,
    color: '#fb923c',
    bg: 'rgba(249,115,22,0.12)',
  },
};

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ activities }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
      {activities.map((activity, index) => {
        const config = activityConfig[activity.type] || activityConfig.lead_created;
        const timeAgo = formatDistanceToNow(new Date(activity.date), {
          locale: ptBR,
          addSuffix: true,
        });

        return (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
              padding: '12px',
              borderRadius: '10px',
              transition: 'background 0.2s',
              cursor: 'default',
            }}
            whileHover={{ backgroundColor: 'rgba(255,255,255,0.03)' }}
          >
            {/* Icon */}
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: config.bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: config.color,
                flexShrink: 0,
              }}
            >
              {config.icon}
            </div>

            {/* Content */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: '13px',
                  color: '#cbd5e1',
                  lineHeight: '1.4',
                  marginBottom: '3px',
                }}
              >
                {activity.description}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '11px', color: '#475569' }}>{activity.userName}</span>
                <span style={{ width: '3px', height: '3px', borderRadius: '50%', background: '#334155' }} />
                <span style={{ fontSize: '11px', color: '#334155' }}>{timeAgo}</span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default ActivityFeed;
