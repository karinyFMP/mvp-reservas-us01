import { useEffect, useState } from 'react';
import { SHELF_OPTIONS } from '../data/initialData';
import type { DeadlineOption, Reservation } from '../types';

interface NewReservationViewProps {
  nextCode: string;
  onCreateReservation: (payload: {
    productName: string;
    clientName: string;
    shelfLocation: string;
    deadlineOption: DeadlineOption;
    origin: 'WhatsApp' | 'Balcão';
  }) => Reservation;
  onShowToast: (message: string) => void;
  onGoToDashboard: () => void;
  onGoToPickup: (code: string) => void;
}

export function NewReservationView({
  nextCode,
  onCreateReservation,
  onShowToast,
  onGoToDashboard,
  onGoToPickup,
}: NewReservationViewProps) {
  const [timeLeft, setTimeLeft] = useState(120);
  const [productName, setProductName] = useState('Vestido floral M');
  const [clientName, setClientName] = useState('Cliente P1');
  const [shelfLocation, setShelfLocation] = useState(SHELF_OPTIONS[0]);
  const [deadlineOption, setDeadlineOption] =
    useState<DeadlineOption>('amanha-14h');
  const [origin, setOrigin] = useState<'WhatsApp' | 'Balcão'>('WhatsApp');
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [createdReservation, setCreatedReservation] =
    useState<Reservation | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [timeLeft]);

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');

  const displayCode = createdReservation ? createdReservation.code : nextCode;
  const displayProduct = productName.trim() || 'Produto reservado';
  const displayClient = (clientName.trim() || 'CLIENTE').toUpperCase();
  const displayDeadlineText =
    deadlineOption === 'amanha-14h'
      ? 'Reservado até amanhã às 14:00 (Prazo limite: 24h)'
      : 'Reservado até hoje às 18:00 (Mesmo dia)';

  const shortDeadlineText =
    deadlineOption === 'amanha-14h' ? 'amanhã até 14h' : 'hoje até 18h';

  function handleCopyWhatsApp() {
    const message = `Olá! Sua reserva foi separada com carinho na loja.\n• Código: ${displayCode}\n• Item: ${displayProduct}\n• Retirada até: ${shortDeadlineText}\n• Local: ${shelfLocation}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(message).catch(() => {});
    }
    setCopiedMsg(true);
    onShowToast('Mensagem copiada para o WhatsApp!');
    window.setTimeout(() => setCopiedMsg(false), 2500);
  }

  function handleConfirm() {
    const cleanProd = productName.trim();
    const cleanClient = clientName.trim();

    if (!cleanProd) {
      setFormError('Informe o nome do produto reservado antes de confirmar.');
      return;
    }
    if (!cleanClient) {
      setFormError('Informe o nome ou código do cliente.');
      return;
    }

    setFormError(null);
    const created = onCreateReservation({
      productName: cleanProd,
      clientName: cleanClient.toUpperCase(),
      shelfLocation,
      deadlineOption,
      origin,
    });
    setCreatedReservation(created);
    onShowToast(`Reserva ${created.code} confirmada e separada!`);
  }

  function handleStartAnother() {
    setCreatedReservation(null);
    setProductName('');
    setClientName('');
    setDeadlineOption('amanha-14h');
    setTimeLeft(120);
    setFormError(null);
  }

  return (
    <div className="flex flex-col w-full pb-8 space-y-6">
      {/* Timer Alert Box */}
      <section className="w-full bg-secondary-container rounded-xl p-4 shadow-sm flex items-center justify-between gap-3 text-on-secondary-fixed">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center shrink-0 text-primary shadow-sm mt-0.5">
            <span className="material-symbols-outlined text-[24px]">timer</span>
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-[12px] tracking-wide font-bold text-secondary">
              Ação Imediata
            </span>
            <p className="text-[16px] md:text-[18px] leading-snug text-on-secondary-container font-bold">
              Separe no espaço de reservas em até 2:00 min
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setTimeLeft(120)}
          title="Reiniciar cronômetro de separação"
          className="shrink-0 flex flex-col items-end gap-0.5 bg-surface-container-lowest px-3 py-1.5 rounded-lg shadow-sm hover:bg-surface-container-low transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
        >
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[18px] text-tertiary">
              schedule
            </span>
            <span
              className={`font-mono text-[20px] leading-[24px] font-bold tabular-nums ${
                timeLeft <= 20 ? 'text-error' : 'text-tertiary'
              }`}
            >
              {mins}:{secs}
            </span>
          </div>
          <span className="text-[11px] font-semibold text-on-surface-variant leading-none">
            Meta: &lt; 2 min
          </span>
        </button>
      </section>

      {/* Mobile-first Stacked Content */}
      <div className="grid grid-cols-1 gap-5 items-start">
        {/* Form Card */}
        <section className="w-full bg-surface-container-lowest rounded-xl p-4 shadow-sm space-y-5 border border-outline-variant/15">
          {/* Field: Produto */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="prod-input"
              className="text-[16px] sm:text-[17px] text-on-surface font-semibold flex items-center justify-between"
            >
              <span>Produto reservado</span>
              {productName.trim().length > 0 && (
                <span className="material-symbols-outlined text-primary text-[20px]">
                  check_circle
                </span>
              )}
            </label>
            <input
              id="prod-input"
              type="text"
              value={productName}
              onChange={(e) => {
                setProductName(e.target.value);
                if (createdReservation) setCreatedReservation(null);
              }}
              placeholder="Ex: Vestido floral M"
              className="w-full h-[54px] px-4 rounded-lg bg-surface-container-low text-[17px] text-on-surface font-medium outline-none focus:bg-surface-container-lowest focus:shadow-md transition-all focus-visible:ring-4 focus-visible:ring-primary/30 border border-transparent focus:border-primary/40"
            />
          </div>

          {/* Field: Cliente */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="client-input"
              className="text-[16px] sm:text-[17px] text-on-surface font-semibold"
            >
              Cliente
            </label>
            <input
              id="client-input"
              type="text"
              maxLength={24}
              value={clientName}
              onChange={(e) => {
                setClientName(e.target.value);
                if (createdReservation) setCreatedReservation(null);
              }}
              placeholder="Ex: CLIENTE P1"
              className="w-full h-[54px] px-4 rounded-lg bg-surface-container-low text-[17px] text-on-surface font-semibold uppercase tracking-wider outline-none focus:bg-surface-container-lowest focus:shadow-md transition-all focus-visible:ring-4 focus-visible:ring-primary/30 border border-transparent focus:border-primary/40"
            />
          </div>

          {/* Field: Origem & Prateleira */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="shelf-select"
                className="text-[15px] text-on-surface font-semibold"
              >
                Prateleira de destino
              </label>
              <select
                id="shelf-select"
                value={shelfLocation}
                onChange={(e) => setShelfLocation(e.target.value)}
                className="w-full h-[48px] px-3.5 rounded-lg bg-surface-container-low text-[15px] font-medium text-on-surface outline-none focus:bg-surface-container-lowest focus-visible:ring-4 focus-visible:ring-primary/30"
              >
                {SHELF_OPTIONS.map((shelf) => (
                  <option key={shelf} value={shelf}>
                    {shelf}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[15px] text-on-surface font-semibold">
                Canal da reserva
              </span>
              <div className="grid grid-cols-2 gap-2 h-[48px] p-1 bg-surface-container-low rounded-lg">
                {(['WhatsApp', 'Balcão'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setOrigin(item)}
                    className={`rounded-md text-[14px] font-semibold transition-colors whitespace-nowrap ${
                      origin === item
                        ? 'bg-surface-container-lowest text-primary shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Selection: Prazo */}
          <div className="flex flex-col gap-2 pt-1">
            <span className="text-[16px] sm:text-[17px] text-on-surface font-semibold">
              Prazo de retirada
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDeadlineOption('amanha-14h')}
                className={`w-full min-h-[56px] px-4 py-3 rounded-xl text-left flex items-center justify-between gap-2 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 ${
                  deadlineOption === 'amanha-14h'
                    ? 'bg-secondary-container/70 ring-2 ring-primary/40 shadow-sm'
                    : 'bg-surface-container-low hover:bg-surface-container'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                      deadlineOption === 'amanha-14h'
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-highest text-on-surface-variant'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {deadlineOption === 'amanha-14h' ? 'check' : 'schedule'}
                    </span>
                  </div>
                  <span className="text-[16px] text-on-surface font-bold truncate">
                    Amanhã até 14h
                  </span>
                </div>
                <span className="text-[12px] bg-surface-container-lowest text-primary px-2.5 py-0.5 rounded-md font-bold shadow-sm shrink-0">
                  Recomendado
                </span>
              </button>

              <button
                type="button"
                onClick={() => setDeadlineOption('hoje-18h')}
                className={`w-full min-h-[56px] px-4 py-3 rounded-xl text-left flex items-center justify-between gap-2 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 ${
                  deadlineOption === 'hoje-18h'
                    ? 'bg-secondary-container/70 ring-2 ring-primary/40 shadow-sm'
                    : 'bg-surface-container-low hover:bg-surface-container'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                      deadlineOption === 'hoje-18h'
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-highest text-on-surface-variant'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {deadlineOption === 'hoje-18h' ? 'check' : 'schedule'}
                    </span>
                  </div>
                  <span className="text-[16px] text-on-surface font-bold truncate">
                    Hoje até 18h
                  </span>
                </div>
                <span className="text-[12px] text-on-surface-variant font-medium shrink-0">
                  Mesmo dia
                </span>
              </button>
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-error-container text-on-error-container text-[14px] font-medium flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{formError}</span>
            </div>
          )}

          {/* Primary Confirmation Footer CTA */}
          <div className="pt-1 space-y-3">
            <button
              type="button"
              onClick={handleConfirm}
              className="w-full h-14 min-h-[56px] px-5 rounded-xl bg-primary text-on-primary text-[16px] sm:text-[17px] font-bold flex items-center justify-center gap-2.5 shadow-md hover:bg-primary-container focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-secondary-container active:scale-[0.99] transition-all"
            >
              <span className="material-symbols-outlined text-[24px]">
                {createdReservation ? 'task_alt' : 'verified'}
              </span>
              <span>
                {createdReservation
                  ? `Reserva ${createdReservation.code} gravada!`
                  : 'Confirmar reserva e registrar separação'}
              </span>
            </button>

            {createdReservation && (
              <div
                role="status"
                aria-live="polite"
                className="p-4 rounded-xl border border-secondary bg-secondary-container/40 text-on-surface space-y-3 shadow-sm"
              >
                <div className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-primary text-[22px] shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <p className="text-[15px] font-medium leading-relaxed">
                    Reserva{' '}
                    <strong className="font-bold text-primary">
                      {createdReservation.code}
                    </strong>{' '}
                    confirmada ({createdReservation.clientName}). Separada em{' '}
                    <strong>{createdReservation.shelfLocation}</strong> —
                    aguardar retirada no prazo.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onGoToDashboard}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-surface-container-lowest text-primary font-semibold text-[13px] shadow-sm hover:bg-surface-container transition-colors whitespace-nowrap"
                  >
                    Ver no painel
                  </button>
                  <button
                    type="button"
                    onClick={() => onGoToPickup(createdReservation.code)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-surface-container-lowest text-on-surface font-semibold text-[13px] shadow-sm hover:bg-surface-container transition-colors whitespace-nowrap"
                  >
                    Abrir na retirada
                  </button>
                  <button
                    type="button"
                    onClick={handleStartAnother}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-primary text-on-primary font-semibold text-[13px] shadow-sm hover:bg-primary-container transition-colors whitespace-nowrap"
                  >
                    Nova reserva
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Physical Tag / Sticker Simulation + WhatsApp Copy */}
        <section className="space-y-4">
          <div className="w-full bg-surface-container-lowest rounded-xl p-4 shadow-md flex flex-col relative overflow-hidden border border-outline-variant/20">
            <div className="w-full flex items-center justify-between gap-2 pb-3 border-b-2 border-dashed border-outline-variant/60">
              <div className="flex items-center gap-1.5 text-primary min-w-0">
                <span className="material-symbols-outlined text-[20px] shrink-0">
                  label
                </span>
                <span className="text-[13px] font-bold tracking-wide truncate">
                  Etiqueta de Balcão e Sacola
                </span>
              </div>
              <span className="text-[12px] font-semibold text-secondary bg-secondary-container px-2.5 py-1 rounded-md flex items-center gap-1 shrink-0 whitespace-nowrap">
                <span className="material-symbols-outlined text-[15px]">
                  print
                </span>
                <span>Pronta p/ colar</span>
              </span>
            </div>

            <div className="py-5 flex flex-col items-center justify-center text-center w-full">
              <span className="text-[12px] font-semibold text-on-surface-variant tracking-wide">
                Código de Identificação
              </span>
              <div className="font-mono text-[50px] leading-[56px] font-extrabold tracking-tight text-primary-container my-1 tabular-nums">
                {displayCode}
              </div>

              <div className="px-4 py-2 bg-surface-container rounded-lg mt-1 mb-2.5 w-full">
                <span className="text-[19px] leading-[26px] text-on-surface font-bold break-words">
                  {displayProduct}
                </span>
              </div>

              <div className="w-full bg-secondary-container/40 border border-secondary-container rounded-lg p-2.5 my-1.5 flex items-center justify-center gap-2 text-primary font-bold text-[15px]">
                <span className="material-symbols-outlined text-[20px] shrink-0">
                  shelves
                </span>
                <span className="break-words">Destino: {shelfLocation}</span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-on-surface-variant text-[14px] mt-2">
                <span className="font-semibold text-on-surface">
                  Identificador: {displayClient}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-tertiary font-bold">
                  {displayDeadlineText}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t-2 border-dashed border-outline-variant/60 flex flex-wrap items-center justify-center gap-1.5 text-center text-on-surface-variant text-[12px] bg-surface-container-low -mx-4 sm:-mx-5 -mb-4 sm:-mb-5 p-3">
              <div className="flex items-center gap-1 font-semibold text-primary">
                <span className="material-symbols-outlined text-[17px]">
                  verified
                </span>
                <span>Etiqueta impressa/preenchida</span>
              </div>
              <span aria-hidden="true">·</span>
              <span className="font-medium">
                Peça separada fisicamente do estoque geral
              </span>
            </div>
          </div>

          {/* WhatsApp Confirmation Helper */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm border border-outline-variant/20 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-primary">
                  chat
                </span>
                <h3 className="text-[15px] font-bold text-on-surface">
                  Mensagem rápida para cliente
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCopyWhatsApp}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-secondary-container text-on-secondary-container text-[13px] font-semibold flex items-center gap-1.5 hover:brightness-95 transition-all whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[17px]">
                  {copiedMsg ? 'task_alt' : 'content_copy'}
                </span>
                <span>{copiedMsg ? 'Mensagem copiada!' : 'Copiar mensagem'}</span>
              </button>
            </div>
            <p className="text-[14px] text-on-surface-variant bg-surface-container-low rounded-lg p-3 leading-relaxed">
              Olá! Sua reserva foi separada com carinho na loja. Código:{' '}
              <strong className="text-on-surface">{displayCode}</strong> · Item:{' '}
              <strong className="text-on-surface">{displayProduct}</strong> ·
              Retirada até{' '}
              <strong className="text-on-surface">{shortDeadlineText}</strong>.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
