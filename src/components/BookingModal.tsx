import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { X, Calendar, Clock, Video, CheckCircle2, AlertCircle, Loader2, Mail, Phone, User, Briefcase, Link2 } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: 'es' | 'en';
  /** Slug del enlace compartible (/agendar/<slug> o ?agendar=<slug>). Vacío = botón interno. */
  slug?: string;
}

interface BookingResponse {
  ok?: boolean;
  meetLink?: string;
  message?: string;
}

const TIME_SLOTS = ['09:30', '10:30', '11:30', '15:00', '16:00', '17:00', '18:00'];
const STORAGE_KEY = 'fp_booked_slots_v1';

const getUpcomingDays = (count: number, lang: 'es' | 'en') => {
  const days: { value: string; label: string; shortDay: string }[] = [];
  const d = new Date();
  let added = 0;
  while (added < count) {
    d.setDate(d.getDate() + 1);
    const dayOfWeek = d.getDay();
    if (dayOfWeek === 0) continue; // Saltar domingos
    const iso = d.toISOString().split('T')[0];
    const shortDay = d.toLocaleDateString(lang === 'es' ? 'es-PE' : 'en-US', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
    });
    days.push({ value: iso, label: shortDay, shortDay });
    added++;
  }
  return days;
};

export const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, language = 'es', slug = '' }) => {
  const isEs = language === 'es';
  const days = useMemo(() => getUpcomingDays(6, language), [language]);

  const [selectedDate, setSelectedDate] = useState<string>(days[0]?.value || '');
  const [selectedTime, setSelectedTime] = useState<string>('15:00');
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [whatsapp, setWhatsapp] = useState<string>('');
  const [business, setBusiness] = useState<string>('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [meetUrl, setMeetUrl] = useState<string>('');

  if (!isOpen) return null;

  const getTakenSlots = (): string[] => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  };

  const takenSlots = getTakenSlots();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !whatsapp.trim()) {
      setStatus('error');
      setErrorMsg(isEs ? 'Completa tu nombre, correo y WhatsApp.' : 'Please fill in your name, email, and WhatsApp.');
      return;
    }

    setStatus('loading');
    setErrorMsg('');

    const webhookUrl =
      (import.meta.env.VITE_LEADS_WEBHOOK_URL as string | undefined) ||
      'https://script.google.com/macros/s/AKfycbzCZQOqYUtPh9yhksNlzzok4Uc5oSzX_ajWpOhXF6XuT6XCeaP4PiB6IdDn5rybBAUFPA/exec';
    const slotKey = `${selectedDate}|${selectedTime}`;

    try {
      let resolvedMeet = '';
      if (webhookUrl && webhookUrl.startsWith('http')) {
        const res = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            type: 'booking',
            date: selectedDate,
            time: selectedTime,
            timezone: 'America/Lima (UTC-5)',
            name: name.trim(),
            email: email.trim(),
            whatsapp: whatsapp.trim(),
            business: business.trim() || 'Proyecto Web / IA',
            source: 'fastpagepro.com',
            slug: slug || 'directo',
          }),
        });
        const data = (await res.json()) as BookingResponse;
        if (data && data.ok === false) {
          throw new Error(data.message || (isEs ? 'Horario ocupado, elige otro.' : 'Slot unavailable.'));
        }
        if (data?.meetLink) resolvedMeet = data.meetLink;
      }

      const updated = [...takenSlots, slotKey];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setMeetUrl(resolvedMeet);
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : isEs ? 'No se pudo agendar. Intenta nuevamente.' : 'Booking failed.');
    }
  };

  const whatsappConfirmUrl = `https://api.whatsapp.com/send?phone=51933667414&text=${encodeURIComponent(
    `Hola FastPage Pro 📅 Acabo de agendar una reunión Google Meet:\n• Fecha: ${selectedDate} (${selectedTime} Perú)\n• Nombre: ${name}\n• Correo: ${email}\n• Proyecto: ${business || 'Web / Automatización'}`
  )}`;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-3xl bg-stone-950 border border-yellow-500/30 shadow-2xl shadow-yellow-500/10 overflow-hidden max-h-[92dvh] overflow-y-auto"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800 bg-stone-900/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-yellow-400/15 border border-yellow-400/40 flex items-center justify-center text-yellow-400">
              <Video size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                {isEs ? 'Agendar Reunión 15 min (Google Meet)' : 'Book 15-min Google Meet Call'}
              </h3>
              <p className="text-[11px] text-stone-400">
                {isEs ? 'Confirmación inmediata con enlace Meet a tu correo' : 'Instant Meet link sent to your email'}
              </p>
              {/* Etiqueta slug: identifica el enlace compartible con el que llegó el cliente */}
              {slug && (
                <span className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-400/10 border border-yellow-400/30 text-[10px] font-bold text-yellow-400 uppercase tracking-wider">
                  <Link2 size={10} className="shrink-0" /> Enlace: {slug}
                </span>
              )}
            </div>
          </div>
          <button onClick={onClose} aria-label="Cerrar" className="p-2 rounded-full text-stone-400 hover:text-white hover:bg-stone-800">
            <X size={18} />
          </button>
        </div>

        <div className="p-6">
          {status === 'success' ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <CheckCircle2 size={30} />
              </div>
              <h4 className="text-xl font-black text-white">{isEs ? '¡Reunión Agendada!' : 'Meeting Scheduled!'}</h4>
              <p className="text-sm text-stone-300">
                {isEs
                  ? `Te esperamos el ${selectedDate} a las ${selectedTime} (Hora Perú). Enviamos los detalles a ${email}.`
                  : `See you on ${selectedDate} at ${selectedTime} (Peru Time). Details sent to ${email}.`}
              </p>
              {meetUrl && (
                <a href={meetUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold">
                  <Video size={14} /> {isEs ? 'Abrir Enlace Google Meet' : 'Open Google Meet Link'}
                </a>
              )}
              <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
                <a href={whatsappConfirmUrl} target="_blank" rel="noopener noreferrer" className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs">
                  {isEs ? 'Confirmar por WhatsApp' : 'Confirm on WhatsApp'}
                </a>
                <button onClick={onClose} className="px-5 py-2.5 rounded-xl bg-stone-800 text-white text-xs font-semibold">
                  {isEs ? 'Cerrar' : 'Close'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-stone-300 mb-2">
                  <Calendar size={13} className="text-yellow-400" /> {isEs ? '1. Elige el día' : '1. Choose date'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {days.map((d) => (
                    <button
                      type="button"
                      key={d.value}
                      onClick={() => setSelectedDate(d.value)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all ${
                        selectedDate === d.value
                          ? 'bg-yellow-400 text-stone-950 border-yellow-300 font-bold'
                          : 'bg-stone-900 text-stone-300 border-stone-800 hover:border-stone-600'
                      }`}
                    >
                      {d.shortDay}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-stone-300 mb-2">
                  <Clock size={13} className="text-yellow-400" /> {isEs ? '2. Hora (Perú UTC-5)' : '2. Time (UTC-5)'}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {TIME_SLOTS.map((slot) => {
                    const isTaken = takenSlots.includes(`${selectedDate}|${slot}`);
                    return (
                      <button
                        type="button"
                        key={slot}
                        disabled={isTaken}
                        onClick={() => setSelectedTime(slot)}
                        className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                          isTaken
                            ? 'bg-stone-900/40 text-stone-600 border-stone-800/50 line-through cursor-not-allowed'
                            : selectedTime === slot
                            ? 'bg-yellow-400 text-stone-950 border-yellow-300'
                            : 'bg-stone-900 text-stone-300 border-stone-800 hover:border-stone-600'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="relative">
                  <User size={14} className="absolute left-3 top-3 text-stone-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isEs ? 'Tu nombre completo' : 'Full name'}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-stone-900 border border-stone-800 text-xs text-white focus:border-yellow-400 outline-none"
                  />
                </div>
                <div className="relative">
                  <Phone size={14} className="absolute left-3 top-3 text-stone-500" />
                  <input
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder={isEs ? 'WhatsApp (ej. 999888777)' : 'WhatsApp number'}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-stone-900 border border-stone-800 text-xs text-white focus:border-yellow-400 outline-none"
                  />
                </div>
              </div>

              <div className="relative">
                <Mail size={14} className="absolute left-3 top-3 text-stone-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isEs ? 'Tu correo (aquí llegará el link de Google Meet)' : 'Email for Google Meet invite'}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-stone-900 border border-stone-800 text-xs text-white focus:border-yellow-400 outline-none"
                />
              </div>

              <div className="relative">
                <Briefcase size={14} className="absolute left-3 top-3 text-stone-500" />
                <input
                  type="text"
                  value={business}
                  onChange={(e) => setBusiness(e.target.value)}
                  placeholder={isEs ? 'Rubro / ¿Qué necesitas? (Web, Tienda, Sistema)' : 'Business / Project goal'}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-stone-900 border border-stone-800 text-xs text-white focus:border-yellow-400 outline-none"
                />
              </div>

              {status === 'error' && (
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
                  <AlertCircle size={14} /> <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 text-stone-950 font-black text-xs uppercase tracking-wide flex items-center justify-center gap-2 hover:brightness-105 disabled:opacity-60"
              >
                {status === 'loading' ? <Loader2 size={15} className="animate-spin" /> : <Video size={15} />}
                {status === 'loading'
                  ? isEs ? 'Agendando y generando Meet...' : 'Scheduling...'
                  : isEs ? 'Confirmar Cita y Enviar Meet al Correo' : 'Confirm & Send Meet Invite'}
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
};
