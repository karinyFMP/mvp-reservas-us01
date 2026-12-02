import { useEffect, useMemo, useState } from 'react';
import type { PickupLogEntry, Reservation } from '../types';
import { ResilientImage } from './ResilientImage';

interface PickupViewProps {
  reservations: Reservation[];
  pickupLog: PickupLogEntry[];
  selectedCode: string;
  onSelectCode: (code: string) => void;
  onConfirmDelivery: (reservationId: string) => void;
}

export function PickupView({
  reservations,
  pickupLog,
  selectedCode,
  onSelectCode,
  onConfirmDelivery,
}: PickupViewProps) {
  const [query, setQuery] = useState(selectedCode || 'R-014');
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastDelivered, setLastDelivered] = useState<Reservation | null>(null);

  useEffect(() => {
    if (selectedCode) {
      setQuery(selectedCode);
      setLastDelivered(null);
    }
  }, [selectedCode]);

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

  const matchedReservation = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return activeReservations[0] ?? null;
    }

    const exactCode = activeReservations.find(
      (r) => r.code.toLowerCase() === q
    );
    if (exactCode) return exactCode;

    return (
      activeReservations.find(
        (r) =>
          r.code.toLowerCase().includes(q) ||
          r.productName.toLowerCase().includes(q) ||
          r.clientName.toLowerCase().includes(q)
      ) ?? null
    );
  }, [activeReservations, query]);

  const quickSuggestions = useMemo(() => {
    return activeReservations.slice(0, 3);
  }, [activeReservations]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (matchedReservation) {
      onSelectCode(matchedReservation.code);
    }
  }

  function handleDeliver() {
    if (!matchedReservation || isProcessing) return;
    const target = matchedReservation;
    setIsProcessing(true);

    window.setTimeout(() => {
      onConfirmDelivery(target.id);
      setLastDelivered(target);
      setIsProcessing(false);
    }, 450);
  }

  return (
    <div className="flex flex-col w-full pb-8 space-y-5">
      {/* Header */}
      <div className="flex flex-col pt-1">
        <h1 className="text-[24px] md:text-[30px] leading-[32px] md:leading-[38px] font-bold tracking-tight text-on-surface text-balance">
          Retirada de Mercadoria
        </h1>
        <p className="text-[14px] md:text-[15px] text-on-surface-variant mt-1">
          Localize pelo código da etiqueta ou nome do cliente para finalizar no balcão
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 items-start">
        {/* Main Column: Search + Featured Card */}
        <div className="space-y-4">
          {/* Search Area */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col gap-3 bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-outline-variant/15"
          >
            <label
              htmlFor="search-input"
              className="text-[15px] font-semibold text-on-surface-variant flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[20px] text-primary">
                qr_code_scanner
              </span>
              <span>Localizar reserva rápida</span>
            </label>

            <div className="relative flex items-center">
              <div className="absolute left-4 pointer-events-none flex items-center text-outline">
                <span className="material-symbols-outlined text-[24px]">
                  search
                </span>
              </div>
              <input
                id="search-input"
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setLastDelivered(null);
                }}
                placeholder="Digite o código ou cliente (ex: R-014)"
                className="w-full h-14 pl-12 pr-12 rounded-lg bg-surface-container-low text-on-surface text-[17px] placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container transition-all"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  aria-label="Limpar campo"
                  onClick={() => {
                    setQuery('');
                    setLastDelivered(null);
                  }}
                  className="absolute right-3 w-10 h-10 rounded-full flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container-high transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
                >
                  <span className="material-symbols-outlined text-[22px]">
                    cancel
                  </span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              <button
                type="submit"
                className="flex-1 min-w-[140px] h-12 sm:h-14 bg-primary-container hover:bg-primary text-on-primary text-[16px] font-semibold rounded-lg flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
              >
                <span className="material-symbols-outlined text-[22px]">
                  manage_search
                </span>
                <span>Localizar</span>
              </button>

              {quickSuggestions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setQuery(item.code);
                    onSelectCode(item.code);
                    setLastDelivered(null);
                  }}
                  className={`h-12 sm:h-14 px-3.5 rounded-lg text-[14px] font-semibold flex items-center gap-1.5 shrink-0 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 ${
                    matchedReservation?.id === item.id && !lastDelivered
                      ? 'bg-secondary-container text-on-secondary-container'
                      : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    history
                  </span>
                  <span className="max-w-[145px] truncate">
                    {item.code} · {item.productName}
                  </span>
                </button>
              ))}
            </div>
          </form>

          {/* Delivery Success Feedback */}
          {lastDelivered && (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-col gap-3 p-4 rounded-xl bg-secondary-container text-on-secondary-container shadow-md border-2 border-primary"
            >
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[28px] text-primary shrink-0 mt-0.5">
                  check_circle
                </span>
                <div className="flex flex-col min-w-0 flex-1">
                  <p className="text-[17px] font-bold text-on-surface leading-tight">
                    Retirada concluída para {lastDelivered.code} (
                    {lastDelivered.clientName}).
                  </p>
                  <p className="text-[14px] text-on-surface-variant mt-1 leading-normal">
                    Peça entregue no balcão e espaço em{' '}
                    <strong>{lastDelivered.shelfLocation}</strong> liberado.
                  </p>
                </div>
              </div>
              {activeReservations.length > 0 && (
                <div className="flex flex-wrap gap-2 pl-10">
                  <button
                    type="button"
                    onClick={() => {
                      setLastDelivered(null);
                      setQuery(activeReservations[0].code);
                    }}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-surface-container-lowest text-primary font-semibold text-[13px] shadow-sm hover:bg-surface-container transition-colors whitespace-nowrap"
                  >
                    Próxima retirada ({activeReservations[0].code})
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Featured Reservation Card */}
          {!lastDelivered && matchedReservation && (
            <article className="flex flex-col bg-surface-container-lowest rounded-xl shadow-md p-4 sm:p-5 space-y-4 border border-outline-variant/15">
              {/* Status Row */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[14px] font-bold ${
                    matchedReservation.status === 'expiring_today'
                      ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                      : matchedReservation.status === 'expired'
                        ? 'bg-error-container text-on-error-container'
                        : 'bg-secondary-container text-on-secondary-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {matchedReservation.status === 'expired'
                      ? 'warning'
                      : 'verified'}
                  </span>
                  <span>
                    {matchedReservation.status === 'expiring_today'
                      ? 'Vence hoje — Prioridade'
                      : matchedReservation.status === 'expired'
                        ? 'Reserva vencida'
                        : 'Aguardando retirada'}
                  </span>
                </span>
                <span className="text-[13px] text-on-surface-variant font-medium">
                  Criada {matchedReservation.createdAt}
                </span>
              </div>

              {/* Code + Product + Thumbnail */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col min-w-0">
                  <span className="text-[12px] font-semibold tracking-wide text-on-surface-variant">
                    Código da Reserva
                  </span>
                  <span className="font-mono text-[34px] leading-[40px] font-extrabold text-primary-container tracking-tight my-1 tabular-nums">
                    {matchedReservation.code}
                  </span>
                  <h2 className="text-[20px] leading-[28px] font-bold text-on-surface break-words">
                    {matchedReservation.productName}
                  </h2>
                  <p className="text-[15px] text-on-surface-variant flex items-center gap-1.5 mt-1">
                    <span className="material-symbols-outlined text-[18px] text-primary shrink-0">
                      chat
                    </span>
                    <span>
                      Cliente:{' '}
                      <strong className="font-semibold text-on-surface">
                        {matchedReservation.clientName}
                      </strong>{' '}
                      (reserva via {matchedReservation.origin})
                    </span>
                  </p>
                </div>

                <div className="w-20 h-20 rounded-lg overflow-hidden bg-surface-container shrink-0 shadow-sm">
                  <ResilientImage
                    src={matchedReservation.imageUrl}
                    alt={matchedReservation.productName}
                    className="w-full h-full object-cover"
                    fallbackIcon="checkroom"
                  />
                </div>
              </div>

              {/* Shelf Location Highlight Box */}
              <div className="flex items-center gap-3 p-4 rounded-xl bg-surface-container-high text-on-surface shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-surface-container-lowest flex items-center justify-center text-primary-container shrink-0 shadow-sm">
                  <span className="material-symbols-outlined text-[28px]">
                    shelves
                  </span>
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-[12px] text-on-surface-variant font-semibold tracking-wide">
                    Localização no Estoque Físico
                  </span>
                  <p className="text-[18px] sm:text-[20px] font-bold text-primary leading-tight mt-0.5 break-words">
                    {matchedReservation.shelfLocation.replace(' • ', ' — ')}
                  </p>
                </div>
              </div>

              {/* Expiration Line */}
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-surface-container-low text-on-surface-variant">
                <span className="material-symbols-outlined text-[20px] text-secondary shrink-0">
                  schedule
                </span>
                <p className="text-[15px]">
                  <span className="font-semibold text-on-surface">
                    Vencimento:
                  </span>{' '}
                  {matchedReservation.deadlineLabel}{' '}
                  <span
                    className={`font-bold ${
                      matchedReservation.status === 'expired'
                        ? 'text-error'
                        : matchedReservation.status === 'expiring_today'
                          ? 'text-tertiary'
                          : 'text-primary'
                    }`}
                  >
                    (
                    {matchedReservation.status === 'expired'
                      ? 'Prazo encerrado'
                      : matchedReservation.status === 'expiring_today'
                        ? 'Vence hoje'
                        : 'No prazo'}
                    )
                  </span>
                </p>
              </div>

              {/* Main Giant Delivery Action */}
              <button
                type="button"
                onClick={handleDeliver}
                disabled={isProcessing}
                className="w-full min-h-[56px] py-3 px-4 bg-primary-container hover:bg-primary disabled:bg-outline text-on-primary text-[18px] font-bold rounded-xl flex items-center justify-center gap-2.5 shadow-md active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 transition-all"
              >
                <span
                  className={`material-symbols-outlined text-[26px] ${
                    isProcessing ? 'animate-spin' : ''
                  }`}
                >
                  {isProcessing ? 'progress_activity' : 'inventory_2'}
                </span>
                <span>
                  {isProcessing
                    ? 'Concluindo entrega...'
                    : 'Confirmar entrega ao cliente'}
                </span>
              </button>
            </article>
          )}

          {/* Empty / Not Found State */}
          {!lastDelivered && !matchedReservation && (
            <div className="bg-surface-container-lowest rounded-xl p-6 text-center shadow-sm border border-outline-variant/20 space-y-3">
              <span className="material-symbols-outlined text-[40px] text-outline">
                search_off
              </span>
              <div>
                <h2 className="text-[18px] font-bold text-on-surface">
                  Nenhuma reserva ativa encontrada para &ldquo;{query}&rdquo;
                </h2>
                <p className="text-[14px] text-on-surface-variant mt-1">
                  Verifique o código na etiqueta ou limpe a busca para ver as reservas ativas.
                </p>
              </div>
              {query && (
                <div className="flex flex-wrap justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-surface-container text-on-surface font-semibold text-[14px] hover:bg-surface-container-high transition-colors"
                  >
                    Limpar busca
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Column: Recent Handed Out Log */}
        <section className="flex flex-col bg-surface-container-lowest rounded-xl p-4 shadow-sm space-y-3 border border-outline-variant/15">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[22px] text-outline">
                history_toggle_off
              </span>
              <h2 className="text-[19px] font-bold text-on-surface">
                Retiradas Hoje
              </h2>
            </div>
            <span className="text-[13px] text-on-surface-variant font-semibold tabular-nums">
              {pickupLog.length}{' '}
              {pickupLog.length === 1 ? 'finalizada' : 'finalizadas'}
            </span>
          </div>

          {pickupLog.length === 0 ? (
            <p className="text-[14px] text-on-surface-variant py-4 text-center">
              Nenhuma entrega registrada hoje ainda.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-surface-container-high">
              {pickupLog.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between py-3 min-h-[56px] gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">
                        done_all
                      </span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[16px] font-semibold text-on-surface truncate">
                        {entry.code} · {entry.productName}
                      </span>
                      <span className="text-[13px] text-on-surface-variant truncate">
                        Cliente: {entry.clientName} ·{' '}
                        <span className="text-primary font-semibold">
                          Retirada em {entry.pickupDuration}
                        </span>
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-[14px] font-bold text-on-surface-variant shrink-0 tabular-nums">
                    {entry.timeStr}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
