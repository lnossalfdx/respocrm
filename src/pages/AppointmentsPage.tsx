import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  User,
  Video,
  Phone as PhoneIcon,
  MessageSquare,
  Calendar,
  Activity,
} from 'lucide-react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  format,
  addMonths,
  subMonths,
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import type { Appointment } from '../types';
import { useAppointmentsStore } from '../store/appointmentsStore';
import { useProfilesStore } from '../store/profilesStore';

const typeConfig: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  reuniao: { label: 'Reunião', color: '#60a5fa', bg: 'rgba(59,130,246,0.15)', icon: <Video size={11} /> },
  followup: { label: 'Follow-up', color: '#22c55e', bg: 'rgba(34,197,94,0.15)', icon: <Activity size={11} /> },
  demo: { label: 'Demo', color: '#c084fc', bg: 'rgba(168,85,247,0.15)', icon: <MessageSquare size={11} /> },
  ligacao: { label: 'Ligação', color: '#fb923c', bg: 'rgba(249,115,22,0.15)', icon: <PhoneIcon size={11} /> },
  outro: { label: 'Outro', color: '#94a3b8', bg: 'rgba(100,116,139,0.15)', icon: <Calendar size={11} /> },
};

const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const AddAppointmentModal: React.FC<{ isOpen: boolean; onClose: () => void; defaultDate?: string }> = ({
  isOpen,
  onClose,
  defaultDate,
}) => {
  const addAppointment = useAppointmentsStore((s) => s.addAppointment);
  const profiles = useProfilesStore((s) => s.profiles);
  const [form, setForm] = useState({
    title: '',
    type: 'reuniao',
    date: defaultDate || format(new Date(), 'yyyy-MM-dd'),
    time: '09:00',
    duration: 60,
    responsibleId: '',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedProfile = profiles.find((p) => p.id === form.responsibleId);
    await addAppointment({
      title: form.title,
      type: form.type as Appointment['type'],
      date: form.date,
      time: form.time,
      duration: form.duration,
      responsibleId: form.responsibleId,
      responsible: selectedProfile?.name || '',
      leadName: '',
      notes: form.notes,
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Novo Agendamento" size="md">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <Input
          label="Título"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
          placeholder="Ex: Reunião de negociação"
        />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Tipo</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="input-dark"
              style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', height: '42px' }}
            >
              {Object.entries(typeConfig).map(([key, val]) => (
                <option key={key} value={key}>{val.label}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Responsável</label>
            <select
              value={form.responsibleId}
              onChange={(e) => setForm({ ...form, responsibleId: e.target.value })}
              className="input-dark"
              style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', height: '42px' }}
            >
              <option value="">Selecionar...</option>
              {profiles.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
          <Input
            label="Data"
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
          />
          <Input
            label="Horário"
            type="time"
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Duração (min)</label>
            <select
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) })}
              className="input-dark"
              style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', height: '42px' }}
            >
              {[15, 30, 45, 60, 90, 120].map((d) => (
                <option key={d} value={d}>{d} min</option>
              ))}
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>Observações</label>
          <textarea
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="input-dark"
            rows={3}
            style={{ borderRadius: '10px', padding: '10px 12px', fontSize: '14px', resize: 'vertical' }}
            placeholder="Informações adicionais..."
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <Button variant="secondary" type="button" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">Agendar</Button>
        </div>
      </form>
    </Modal>
  );
};

export const AppointmentsPage: React.FC = () => {
  const appointments = useAppointmentsStore((s) => s.appointments);
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState<Date>(today);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [defaultDate, setDefaultDate] = useState('');

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const getAppointmentsForDay = (day: Date): Appointment[] => {
    const dayStr = format(day, 'yyyy-MM-dd');
    return appointments.filter((a) => a.date === dayStr);
  };

  const selectedDayAppointments = getAppointmentsForDay(selectedDay).sort(
    (a, b) => a.time.localeCompare(b.time)
  );

  const currentMonthStr = format(currentDate, 'yyyy-MM');
  const monthAppointmentsCount = appointments.filter((a) => a.date.startsWith(currentMonthStr)).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#e2e8f0', margin: 0 }}>Agendamentos</h2>
          <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0' }}>
            {monthAppointmentsCount} agendamento(s) este mês
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setDefaultDate(format(selectedDay, 'yyyy-MM-dd'));
            setAddModalOpen(true);
          }}
        >
          <Plus size={16} />
          Novo Agendamento
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '20px', alignItems: 'start' }}>
        {/* Calendar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'rgba(18,18,31,0.8)',
            border: '1px solid rgba(30,120,42,0.12)',
            borderRadius: '16px',
            padding: '24px',
          }}
        >
          {/* Month navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <button
              onClick={() => setCurrentDate(subMonths(currentDate, 1))}
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#94a3b8',
              }}
            >
              <ChevronLeft size={16} />
            </button>

            <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#e2e8f0', margin: 0, textTransform: 'capitalize' }}>
              {format(currentDate, 'MMMM yyyy', { locale: ptBR })}
            </h3>

            <button
              onClick={() => setCurrentDate(addMonths(currentDate, 1))}
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#94a3b8',
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Weekday headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', marginBottom: '4px' }}>
            {weekDays.map((day) => (
              <div
                key={day}
                style={{
                  textAlign: 'center',
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#475569',
                  padding: '6px 0',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
            {calendarDays.map((day) => {
              const dayAppts = getAppointmentsForDay(day);
              const isCurrentMonth = isSameMonth(day, currentDate);
              const isToday = isSameDay(day, today);
              const isSelected = isSameDay(day, selectedDay);

              return (
                <div
                  key={day.toISOString()}
                  onClick={() => setSelectedDay(day)}
                  style={{
                    minHeight: '72px',
                    padding: '6px',
                    borderRadius: '8px',
                    background: isSelected
                      ? 'rgba(34,197,94,0.12)'
                      : isToday
                      ? 'rgba(34,197,94,0.06)'
                      : 'transparent',
                    border: isSelected
                      ? '1px solid rgba(34,197,94,0.4)'
                      : isToday
                      ? '1px solid rgba(34,197,94,0.25)'
                      : '1px solid transparent',
                    opacity: isCurrentMonth ? 1 : 0.3,
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.03)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      (e.currentTarget as HTMLElement).style.background = isToday ? 'rgba(34,197,94,0.06)' : 'transparent';
                    }
                  }}
                >
                  <div
                    style={{
                      fontSize: '13px',
                      fontWeight: isToday || isSelected ? 700 : 400,
                      color: isToday ? '#22c55e' : isSelected ? '#22c55e' : isCurrentMonth ? '#cbd5e1' : '#475569',
                      marginBottom: '4px',
                      width: '22px',
                      height: '22px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '50%',
                      background: isToday ? 'rgba(34,197,94,0.2)' : 'transparent',
                    }}
                  >
                    {format(day, 'd')}
                  </div>

                  {/* Appointment dots */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    {dayAppts.slice(0, 3).map((appt) => {
                      const tc = typeConfig[appt.type];
                      return (
                        <div
                          key={appt.id}
                          style={{
                            fontSize: '10px',
                            background: tc.bg,
                            color: tc.color,
                            borderRadius: '3px',
                            padding: '1px 4px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {appt.time} {appt.title.split(' ').slice(0, 2).join(' ')}
                        </div>
                      );
                    })}
                    {dayAppts.length > 3 && (
                      <div style={{ fontSize: '10px', color: '#64748b' }}>+{dayAppts.length - 3}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Day view */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            background: 'rgba(18,18,31,0.8)',
            border: '1px solid rgba(30,120,42,0.12)',
            borderRadius: '16px',
            padding: '20px',
          }}
        >
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#e2e8f0', margin: 0, textTransform: 'capitalize' }}>
              {format(selectedDay, "EEEE, d 'de' MMMM", { locale: ptBR })}
            </h3>
            <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 0' }}>
              {selectedDayAppointments.length} agendamento(s)
            </p>
          </div>

          <AnimatePresence mode="wait">
            {selectedDayAppointments.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ textAlign: 'center', padding: '40px 20px', color: '#475569', fontSize: '13px' }}
              >
                <Calendar size={32} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                Nenhum agendamento neste dia
                <br />
                <button
                  onClick={() => {
                    setDefaultDate(format(selectedDay, 'yyyy-MM-dd'));
                    setAddModalOpen(true);
                  }}
                  style={{
                    marginTop: '12px',
                    background: 'none',
                    border: '1px dashed rgba(34,197,94,0.3)',
                    borderRadius: '8px',
                    padding: '8px 16px',
                    color: '#22c55e',
                    fontSize: '12px',
                    cursor: 'pointer',
                    fontFamily: "'Space Grotesk', sans-serif",
                  }}
                >
                  + Adicionar agendamento
                </button>
              </motion.div>
            ) : (
              <motion.div
                key={format(selectedDay, 'yyyy-MM-dd')}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
              >
                {selectedDayAppointments.map((appt, i) => {
                  const tc = typeConfig[appt.type];
                  return (
                    <motion.div
                      key={appt.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      style={{
                        borderLeft: `3px solid ${tc.color}`,
                        background: tc.bg,
                        borderRadius: '0 10px 10px 0',
                        padding: '12px 14px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ color: tc.color }}>{tc.icon}</span>
                          <span style={{ fontSize: '11px', color: tc.color, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            {tc.label}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#64748b' }}>
                          <Clock size={11} />
                          {appt.time} · {appt.duration}min
                        </div>
                      </div>

                      <div style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0', marginBottom: '4px' }}>
                        {appt.title}
                      </div>

                      {appt.leadName && (
                        <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '4px' }}>
                          Lead: {appt.leadName}
                        </div>
                      )}

                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#475569' }}>
                        <User size={10} />
                        {appt.responsible}
                      </div>

                      {appt.notes && (
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px', lineHeight: '1.4', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '6px' }}>
                          {appt.notes}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Type legend */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        style={{
          display: 'flex',
          gap: '16px',
          flexWrap: 'wrap',
          padding: '14px 18px',
          background: 'rgba(18,18,31,0.6)',
          border: '1px solid rgba(30,120,42,0.1)',
          borderRadius: '12px',
        }}
      >
        <span style={{ fontSize: '11px', color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Legenda:
        </span>
        {Object.entries(typeConfig).map(([key, val]) => (
          <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '3px', background: val.bg, border: `1px solid ${val.color}` }} />
            <span style={{ fontSize: '12px', color: '#64748b' }}>{val.label}</span>
          </div>
        ))}
      </motion.div>

      <AddAppointmentModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        defaultDate={defaultDate}
      />
    </div>
  );
};

export default AppointmentsPage;
