import { CalendarCheck, DollarSign, TicketCheck, Users } from 'lucide-react';
import type { EventStats } from '../types';

interface AdminStatsStripProps {
  stats: EventStats;
}

export function AdminStatsStrip({ stats }: AdminStatsStripProps) {
  const cards = [
    {
      label: 'Total Revenue',
      value: `$${stats.totalRevenue.toFixed(2)}`,
      icon: DollarSign,
      style: 'bg-blush-50 border-blush-200 text-blush-800',
      iconBg: 'bg-blush-200/70 text-blush-700',
    },
    {
      label: 'Tickets Sold',
      value: String(stats.totalTicketsSold),
      icon: TicketCheck,
      style: 'bg-pista-50 border-pista-200 text-pista-900',
      iconBg: 'bg-pista-200/80 text-pista-700',
    },
    {
      label: 'Upcoming Events',
      value: `${stats.upcomingEvents} / ${stats.totalEvents}`,
      icon: CalendarCheck,
      style: 'bg-blush-50 border-blush-200 text-blush-800',
      iconBg: 'bg-blush-200/70 text-blush-700',
    },
    {
      label: 'Seats Available',
      value: String(stats.totalSeatsAvailable),
      icon: Users,
      style: 'bg-pista-50 border-pista-200 text-pista-900',
      iconBg: 'bg-pista-200/80 text-pista-700',
    },
  ];

  return (
    <section aria-label="Admin Analytics" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`rounded-2xl border p-4 shadow-sm flex items-center justify-between gap-3 ${card.style}`}
          >
            <div>
              <p className="text-xs font-medium opacity-80">{card.label}</p>
              <p className="text-xl font-bold mt-0.5">{card.value}</p>
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg}`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </section>
  );
}
