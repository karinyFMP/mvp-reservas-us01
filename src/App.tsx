import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { BottomNav } from './components/BottomNav';
import { DashboardView } from './components/DashboardView';
import { NewReservationView } from './components/NewReservationView';
import { PickupView } from './components/PickupView';
import {
  FLORAL_DRESS_IMAGE_1,
  INITIAL_PICKUP_LOG,
  INITIAL_RESERVATIONS,
} from './data/initialData';
import type {
  DeadlineOption,
  PickupLogEntry,
  Reservation,
  ReservationStatus,
  TabId,
} from './types';

const STORAGE_KEY_RESERVATIONS = 'reservafacil_reservations_v1';
const STORAGE_KEY_PICKUP_LOG = 'reservafacil_pickup_log_v1';

function loadStoredReservations(): Reservation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RESERVATIONS);
    if (!raw) return INITIAL_RESERVATIONS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as Reservation[];
    }
  } catch {
    // fallback to seed data
  }
  return INITIAL_RESERVATIONS;
}

function loadStoredPickupLog(): PickupLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PICKUP_LOG);
    if (!raw) return INITIAL_PICKUP_LOG;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as PickupLogEntry[];
    }
  } catch {
    // fallback to seed data
  }
  return INITIAL_PICKUP_LOG;
}

function computeNextCode(reservations: Reservation[]): string {
  let maxNum = 14;
  for (const item of reservations) {
    const match = /^R-(\d+)$/i.exec(item.code.trim());
    if (match) {
      const num = Number.parseInt(match[1], 10);
      if (!Number.isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }
  return `R-${String(maxNum + 1).padStart(3, '0')}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('inicio');
  const [reservations, setReservations] = useState<Reservation[]>(
    loadStoredReservations
  );
  const [pickupLog, setPickupLog] =
    useState<PickupLogEntry[]>(loadStoredPickupLog);
  const [selectedPickupCode, setSelectedPickupCode] = useState<string>('R-014');

  const [lastReleasedInfo, setLastReleasedInfo] = useState<{
    reservation: Reservation;
    previousStatus: ReservationStatus;
  } | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_RESERVATIONS,
        JSON.stringify(reservations)
      );
    } catch {
      // ignore storage quota errors
    }
  }, [reservations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PICKUP_LOG, JSON.stringify(pickupLog));
    } catch {
      // ignore storage quota errors
    }
  }, [pickupLog]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  const activeCount = useMemo(
    () =>
      reservations.filter(
        (r) =>
          r.status === 'waiting' ||
          r.status === 'expiring_today' ||
          r.status === 'expired'
      ).length,
    [reservations]
  );

  const nextCode = useMemo(
    () => computeNextCode(reservations),
    [reservations]
  );

  function handleSelectTab(tab: TabId) {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleGoToPickup(code: string) {
    setSelectedPickupCode(code);
    setActiveTab('retirada');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleCreateReservation(payload: {
    productName: string;
    clientName: string;
    shelfLocation: string;
    deadlineOption: DeadlineOption;
    origin: 'WhatsApp' | 'Balcão';
  }): Reservation {
    const code = computeNextCode(reservations);
    const now = new Date();
    const timeStr = now.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const isToday = payload.deadlineOption === 'hoje-18h';
    const newReservation: Reservation = {
      id: `res-${code.toLowerCase()}-${Date.now()}`,
      code,
      productName: payload.productName,
      clientName: payload.clientName,
      shelfLocation: payload.shelfLocation,
      deadlineOption: payload.deadlineOption,
      deadlineLabel: isToday ? 'Hoje até 18:00' : 'Amanhã até 14:00',
      status: isToday ? 'expiring_today' : 'waiting',
      origin: payload.origin,
      imageUrl: payload.productName.toLowerCase().includes('vestido')
        ? FLORAL_DRESS_IMAGE_1
        : undefined,
      createdAt: `Hoje, ${timeStr}`,
    };

    setReservations((prev) => [newReservation, ...prev]);
    return newReservation;
  }

  function handleReleaseToStock(id: string) {
    const target = reservations.find((r) => r.id === id);
    if (!target) return;

    const timeStr = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setLastReleasedInfo({
      reservation: target,
      previousStatus: target.status,
    });

    setReservations((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: 'released', releasedAt: timeStr }
          : item
      )
    );
    showToast(`Reserva ${target.code} liberada para venda no estoque.`);
  }

  function handleUndoRelease() {
    if (!lastReleasedInfo) return;
    const { reservation, previousStatus } = lastReleasedInfo;

    setReservations((prev) =>
      prev.map((item) =>
        item.id === reservation.id
          ? { ...item, status: previousStatus, releasedAt: undefined }
          : item
      )
    );
    setLastReleasedInfo(null);
    showToast(`Reserva ${reservation.code} restaurada para o painel.`);
  }

  function handleConfirmDelivery(reservationId: string) {
    const target = reservations.find((r) => r.id === reservationId);
    if (!target) return;

    const timeStr = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setReservations((prev) =>
      prev.map((item) =>
        item.id === reservationId
          ? { ...item, status: 'delivered', deliveredAt: timeStr }
          : item
      )
    );

    const newLog: PickupLogEntry = {
      id: `log-${target.code.toLowerCase()}-${Date.now()}`,
      code: target.code,
      productName: target.productName,
      clientName: target.clientName,
      shelfLocation: target.shelfLocation,
      pickupDuration: '0:18',
      timeStr,
    };

    setPickupLog((prev) => [newLog, ...prev]);
    showToast(`Entrega de ${target.code} registrada com sucesso!`);
  }

  function handleResetDemo() {
    setReservations(INITIAL_RESERVATIONS);
    setPickupLog(INITIAL_PICKUP_LOG);
    setLastReleasedInfo(null);
    setSelectedPickupCode('R-014');
    localStorage.removeItem(STORAGE_KEY_RESERVATIONS);
    localStorage.removeItem(STORAGE_KEY_PICKUP_LOG);
    showToast('Dados iniciais restaurados!');
  }

  return (
    <div className="min-h-screen bg-surface-container-high/70 flex justify-center">
      <div className="min-h-screen w-full max-w-[430px] flex flex-col bg-surface text-on-surface sm:shadow-xl sm:border-x sm:border-outline-variant/25 relative">
        <AppHeader
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onResetDemo={handleResetDemo}
          activeCount={activeCount}
        />

        <main className="flex-1 w-full px-4 pt-[72px] pb-24">
        {activeTab === 'inicio' && (
          <DashboardView
            reservations={reservations}
            lastReleased={lastReleasedInfo?.reservation ?? null}
            onReleaseToStock={handleReleaseToStock}
            onUndoRelease={handleUndoRelease}
            onDismissReleaseBanner={() => setLastReleasedInfo(null)}
            onGoToPickup={handleGoToPickup}
            onGoToReserve={() => handleSelectTab('reservar')}
          />
        )}

        {activeTab === 'reservar' && (
          <NewReservationView
            nextCode={nextCode}
            onCreateReservation={handleCreateReservation}
            onShowToast={showToast}
            onGoToDashboard={() => handleSelectTab('inicio')}
            onGoToPickup={handleGoToPickup}
          />
        )}

        {activeTab === 'retirada' && (
          <PickupView
            reservations={reservations}
            pickupLog={pickupLog}
            selectedCode={selectedPickupCode}
            onSelectCode={setSelectedPickupCode}
            onConfirmDelivery={handleConfirmDelivery}
          />
        )}
      </main>

      {/* Global Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-[14px] font-semibold max-w-[min(400px,92vw)]"
        >
          <span className="material-symbols-outlined text-primary-fixed text-[20px] shrink-0">
            check_circle
          </span>
          <span className="leading-snug">{toastMessage}</span>
        </div>
      )}

      <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
      </div>
    </div>
  );
}
