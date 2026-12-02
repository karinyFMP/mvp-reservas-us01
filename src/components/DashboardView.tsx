import { useMemo, useState } from 'react';
import type { Reservation, ReservationStatus } from '../types';
import { ResilientImage } from './ResilientImage';

interface DashboardViewProps {
  reservations: Reservation[];
  lastReleased: Reservation | null;
  onReleaseToStock: (id: string) => void;
  onUndoRelease: () => void;
  onDismissReleaseBanner: () => void;
  onGoToPickup: (code: string) => void;
  onGoToReserve: () => void;
}

type FilterOption = 'all' | 'waiting' | 'expiring_today' | 'expired';

const STATUS_DISPLAY: Record<
  Extract<ReservationStatus, 'waiting' | 'expiring_today' | 'expired'>,
  {
    label: string;
    icon: string;
    boxClass: string;
  }
> = {
  waiting: {
    label: 'No prazo',
    icon: 'schedule',
    boxClass: 'bg-secondary-container text-on-secondary-container',
  },
  expiring_today: {
    label: 'Vence hoje (Atenção)',
    icon: 'warning',
    boxClass: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
  },
  expired: {
    label: 'Vencida • Desocupar',
    icon: 'error',
    boxClass: 'bg-error-container text-on-error-container',
  },
};

function formatTwoDigits(n: number): string {
  return String(n).padStart(2, '0');
}

export function DashboardView({
  reservations,
  lastReleased,
  onReleaseToStock,
  onUndoRelease,
  onDismissReleaseBanner,
  onGoToPickup,
  onGoToReserve,
}: DashboardViewProps) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterOption>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const activeReservations = useMemo(
    () =>
      reservations.filter(
        (r) =>
          r.status === 'waiting' ||
          r.status === 'expiring_today' ||
          r.status === 'expired'
      ),
    [reservations]
  );

  const counts = useMemo(() => {
    let waiting = 0;
    let expiringToday = 0;
    let expired = 0;

    for (const item of activeReservations) {
      if (item.status === 'waiting') waiting++;
      else if (item.status === 'expiring_today') expiringToday++;
      else if (item.status === 'expired') expired++;
    }

    return { waiting, expiringToday, expired };
  }, [activeReservations]);

  const filteredReservations = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const priorityOrder: Record<string, number> = {
      expired: 0,
      expiring_today: 1,
      waiting: 2,
    };

    return activeReservations
      .filter((item) => {
        if (activeFilter !== 'all' && item.status !== activeFilter) {
          return false;
        }
        if (!q) return true;
        return (
          item.code.toLowerCase().includes(q) ||
          item.productName.toLowerCase().includes(q) ||
          item.clientName.toLowerCase().includes(q) ||
          item.shelfLocation.toLowerCase().includes(q)
        );
      })
      .sort(
        (a, b) =>
          (priorityOrder[a.status] ?? 9) - (priorityOrder[b.status] ?? 9)
      );
  }, [activeReservations, activeFilter, searchTerm]);

  function toggleMetricFilter(target: Exclude<FilterOption, 'all'>) {
    setActiveFilter((prev) => (prev === target ? 'all' : target));
  }

  return (
    <div className="flex flex-col w-full pb-6 space-y-6">
      {/* Banner / Page Header */}
      <section className="flex items-end justify-between gap-4 pt-1">
        <div>
          <h1 className="text-[26px] md:text-[32px] leading-[34px] md:leading-[40px] font-bold tracking-tight text-on-surface text-balance">
            Painel de Reservas
          </h1>
          <p className="text-[14px] md:text-[15px] text-on-surface-variant mt-1">
            Acompanhe prazos de prateleira e libere peças vencidas rapidamente
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToReserve}
          className="shrink-0 inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-primary text-on-primary text-[14px] font-semibold shadow-sm hover:bg-primary-container transition-colors whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Reservar</span>
        </button>
      </section>

      {/* Bento Metrics Grid */}
      <section
        aria-label="Resumo do dia"
        className="grid grid-cols-1 gap-3"
      >
        {/* Métrica 1: Aguardando */}
        <button
          type="button"
          onClick={() => toggleMetricFilter('waiting')}
          aria-pressed={activeFilter === 'waiting'}
          className={`bg-surface-container-low p-4 rounded-xl shadow-sm flex items-center justify-between text-left transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 ${
            activeFilter === 'waiting'
              ? 'ring-2 ring-primary bg-secondary-container/35'
              : 'hover:bg-surface-container'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-[52px] h-[52px] min-w-[52px] rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center">
              <span className="material-symbols-outlined material-symbols-filled text-[28px]">
                schedule
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[17px] leading-[24px] font-semibold text-on-surface">
                Aguardando
              </span>
              <span className="text-[13px] leading-[18px] text-on-surface-variant font-medium truncate">
                Dentro do prazo regular
              </span>
            </div>
          </div>
          <span className="text-[32px] leading-[40px] font-bold text-primary tabular-nums pl-2">
            {formatTwoDigits(counts.waiting)}
          </span>
        </button>

        {/* Métrica 2: Vencem Hoje */}
        <button
          type="button"
          onClick={() => toggleMetricFilter('expiring_today')}
          aria-pressed={activeFilter === 'expiring_today'}
          className={`bg-tertiary-fixed p-4 rounded-xl shadow-sm flex items-center justify-between text-left transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tertiary/30 ${
            activeFilter === 'expiring_today'
              ? 'ring-2 ring-tertiary'
              : 'hover:brightness-[0.98]'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-[52px] h-[52px] min-w-[52px] rounded-xl bg-tertiary-container text-on-tertiary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]">
                notification_important
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[17px] leading-[24px] font-semibold text-on-tertiary-fixed-variant">
                  Vencem hoje
                </span>
                <span className="bg-tertiary-container text-on-tertiary px-2 py-0.5 rounded-md text-[11px] leading-tight font-bold tracking-wide">
                  Atenção
                </span>
              </div>
              <span className="text-[13px] leading-[18px] text-tertiary font-medium truncate">
                Requer contato rápido
              </span>
            </div>
          </div>
          <span className="text-[32px] leading-[40px] font-bold text-tertiary tabular-nums pl-2">
            {formatTwoDigits(counts.expiringToday)}
          </span>
        </button>

        {/* Métrica 3: Vencidas */}
        <button
          type="button"
          onClick={() => toggleMetricFilter('expired')}
          aria-pressed={activeFilter === 'expired'}
          className={`bg-error-container p-4 rounded-xl shadow-sm flex items-center justify-between text-left transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-error/30 ${
            activeFilter === 'expired'
              ? 'ring-2 ring-error'
              : 'hover:brightness-[0.98]'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-[52px] h-[52px] min-w-[52px] rounded-xl bg-error text-on-error flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]">
                warning
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[17px] leading-[24px] font-semibold text-on-error-container">
                  Vencidas
                </span>
                <span className="bg-error text-on-error px-2 py-0.5 rounded-md text-[11px] leading-tight font-bold tracking-wide">
                  Alerta
                </span>
              </div>
              <span className="text-[13px] leading-[18px] text-on-error-container font-medium truncate">
                Prontas para desocupar
              </span>
            </div>
          </div>
          <span className="text-[32px] leading-[40px] font-bold text-error tabular-nums pl-2">
            {formatTwoDigits(counts.expired)}
          </span>
        </button>
      </section>

      {/* Release Feedback Banner with Undo */}
      {lastReleased && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-secondary-container border border-secondary text-on-surface rounded-xl shadow-sm"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="material-symbols-outlined text-primary text-[22px] shrink-0 mt-0.5">
              check_circle
            </span>
            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-on-surface leading-snug">
                Reserva {lastReleased.code} ({lastReleased.productName}) encerrada.
              </p>
              <p className="text-[13px] text-on-surface-variant mt-0.5">
                Produto liberado para venda no estoque da loja e espaço desocupado.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onUndoRelease}
              className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-surface-container-lowest text-primary font-semibold text-[13px] hover:bg-surface-container transition-colors whitespace-nowrap shadow-sm"
            >
              Desfazer
            </button>
            <button
              type="button"
              onClick={onDismissReleaseBanner}
              aria-label="Fechar aviso"
              className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container-lowest/70 transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>
      )}

      {/* Active Reservations List Section */}
      <section className="flex flex-col space-y-3 pt-1">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[22px] leading-[30px] font-bold tracking-tight text-on-surface">
              Reservas Atuais
            </h2>
            <span className="text-[14px] font-bold text-on-surface-variant tabular-nums">
              · {filteredReservations.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setFilterOpen((prev) => !prev)}
            aria-expanded={filterOpen}
            className="text-primary text-[15px] font-semibold flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg hover:bg-secondary-container/40 transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">
              filter_list
            </span>
            <span>{filterOpen ? 'Ocultar filtros' : 'Filtrar'}</span>
          </button>
        </div>

        {/* Interactive Filter Toolbar */}
        {(filterOpen || activeFilter !== 'all') && (
          <div className="bg-surface-container-low p-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'Todas' },
                  { id: 'waiting', label: 'Aguardando' },
                  { id: 'expiring_today', label: 'Vencem hoje' },
                  { id: 'expired', label: 'Vencidas' },
                ] as { id: FilterOption; label: string }[]
              ).map((tab) => {
                const selected = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFilter(tab.id)}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      selected
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {filterOpen && (
              <div className="relative flex-1 sm:max-w-xs">
                <span className="material-symbols-outlined text-[18px] text-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  search
                </span>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filtrar por código, peça ou cliente..."
                  className="w-full h-10 pl-9 pr-3 rounded-lg bg-surface-container-lowest text-[14px] text-on-surface placeholder:text-outline border border-outline-variant/40 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            )}
          </div>
        )}

        {/* Cards Grid */}
        {filteredReservations.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-xl p-8 text-center shadow-sm border border-outline-variant/25 flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-[40px] text-primary">
              inventory_2
            </span>
            <div>
              <p className="text-[17px] font-bold text-on-surface">
                Nenhuma reserva encontrada neste filtro
              </p>
              <p className="text-[14px] text-on-surface-variant mt-1">
                {activeFilter !== 'all' || searchTerm
                  ? 'Limpe os filtros para visualizar todas as reservas ativas.'
                  : 'Registre uma nova reserva de balcão ou WhatsApp.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {(activeFilter !== 'all' || searchTerm) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveFilter('all');
                    setSearchTerm('');
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-surface-container text-on-surface font-semibold text-[14px] hover:bg-surface-container-high transition-colors whitespace-nowrap"
                >
                  Mostrar todas
                </button>
              )}
              <button
                type="button"
                onClick={onGoToReserve}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-primary text-on-primary font-semibold text-[14px] hover:bg-primary-container transition-colors whitespace-nowrap"
              >
                Nova reserva
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredReservations.map((item) => {
              const statusMeta =
                STATUS_DISPLAY[
                  item.status as keyof typeof STATUS_DISPLAY
                ] ?? STATUS_DISPLAY.waiting;

              const isUrgentOrExpired =
                item.status === 'expired' || item.status === 'expiring_today';

              return (
                <article
                  key={item.id}
                  className="bg-surface-container-lowest p-4 rounded-xl shadow-md flex flex-col justify-between space-y-4 border border-outline-variant/15"
                >
                  <div className="space-y-4">
                    {/* Card Top Row: Code + Status */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="bg-surface-container-high text-on-surface px-2.5 py-1 rounded font-mono text-[18px] leading-[24px] font-bold tracking-tight tabular-nums">
                        {item.code}
                      </span>
                      <div
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[13px] font-bold ${statusMeta.boxClass}`}
                      >
                        <span className="material-symbols-outlined material-symbols-filled text-[17px] shrink-0">
                          {statusMeta.icon}
                        </span>
                        <span>
                          {item.status === 'expiring_today'
                            ? `${item.deadlineLabel} (Atenção)`
                            : item.status === 'expired'
                              ? item.deadlineLabel
                              : `${item.deadlineLabel} (No prazo)`}
                        </span>
                      </div>
                    </div>

                    {/* Product Photo + Title */}
                    <div className="flex items-center gap-3.5">
                      <div className="w-16 h-16 rounded-lg bg-surface-container-high overflow-hidden shrink-0">
                        <ResilientImage
                          src={item.imageUrl}
                          alt={item.productName}
                          className="w-full h-full object-cover"
                          fallbackIcon="checkroom"
                        />
                      </div>
                      <div className="flex flex-col min-w-0 justify-center">
                        <h3 className="text-[18px] leading-[24px] font-semibold text-on-surface break-words">
                          {item.productName}
                        </h3>
                        <p className="text-[13px] text-on-surface-variant mt-0.5">
                          {item.origin} · Criada {item.createdAt}
                        </p>
                      </div>
                    </div>

                    {/* Client + Shelf Location Info Box */}
                    <div className="bg-surface-container-low p-3.5 rounded-lg flex flex-col space-y-2.5 text-on-surface">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="material-symbols-outlined text-[20px] text-primary shrink-0">
                          person
                        </span>
                        <span className="text-[16px] font-semibold text-on-surface break-words">
                          {item.clientName}
                        </span>
                      </div>
                      <div className="flex items-start gap-2 pt-2.5 border-t border-surface-container-high">
                        <span className="material-symbols-outlined text-[20px] text-primary shrink-0 mt-0.5">
                          location_on
                        </span>
                        <p className="text-[15px] font-medium text-on-surface leading-snug break-words">
                          {item.shelfLocation}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="pt-1 flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      onClick={() => onGoToPickup(item.code)}
                      className="flex-1 min-h-[48px] px-3.5 py-2 bg-primary-container hover:bg-primary text-on-primary text-[14px] font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-secondary-container"
                    >
                      <span className="material-symbols-outlined text-[20px] shrink-0">
                        shopping_bag
                      </span>
                      <span>Registrar retirada</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onReleaseToStock(item.id)}
                      className={`min-h-[48px] px-3.5 py-2 rounded-xl flex items-center justify-center gap-2 text-[14px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-error/30 ${
                        isUrgentOrExpired
                          ? 'border-2 border-error bg-surface text-error hover:bg-error-container'
                          : 'border border-outline-variant bg-surface-container-low text-on-surface-variant hover:bg-error-container hover:text-error hover:border-error/40'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px] shrink-0">
                        inventory_2
                      </span>
                      <span>Liberar p/ venda</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
