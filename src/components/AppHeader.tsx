import { useEffect, useRef, useState } from 'react';
import { LOGO_URL } from '../data/initialData';
import type { TabId } from '../types';
import { ResilientImage } from './ResilientImage';

interface AppHeaderProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  onResetDemo: () => void;
  activeCount: number;
}

const TAB_TITLES: Record<TabId, string> = {
  inicio: 'Início',
  reservar: 'Reservar',
  retirada: 'Retirada',
};

export function AppHeader({
  activeTab,
  onSelectTab,
  onResetDemo,
  activeCount,
}: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  return (
    <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-50 pt-safe bg-surface/95 backdrop-blur-xl border-b border-outline-variant/25">
      <div className="h-14 px-4 flex items-center justify-between gap-3">
        {/* Zone 1: Brand / Active Mobile Screen Title */}
        <button
          type="button"
          onClick={() => onSelectTab('inicio')}
          className="flex items-center gap-2.5 min-w-0 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 rounded-lg py-1"
        >
          <ResilientImage
            src={LOGO_URL}
            alt="ReservaFácil Logo"
            className="h-8 w-8 object-contain flex-shrink-0 rounded-lg"
            isLogo
          />
          <span className="text-[19px] leading-none font-bold text-on-surface truncate">
            {TAB_TITLES[activeTab]}
          </span>
        </button>

        {/* Zone 2: Operator Profile */}
        <div className="flex items-center gap-2 shrink-0" ref={menuRef}>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label="Menu do operador"
              className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-secondary-container"
            >
              <span className="material-symbols-outlined text-[20px]">person</span>
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 rounded-2xl bg-surface-container-lowest shadow-lg border border-outline-variant/40 p-3 z-50"
              >
                <div className="px-2 py-2 border-b border-surface-container-high">
                  <p className="text-[14px] font-bold text-on-surface">
                    Atendimento de Balcão
                  </p>
                  <p className="text-[12px] text-on-surface-variant mt-0.5 tabular-nums">
                    {activeCount} {activeCount === 1 ? 'reserva ativa' : 'reservas ativas'} no momento
                  </p>
                </div>
                <div className="pt-2 flex flex-col gap-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onResetDemo();
                      setMenuOpen(false);
                    }}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl text-left text-[14px] font-medium text-on-surface hover:bg-surface-container-low flex items-center gap-2.5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px] text-primary">
                      restart_alt
                    </span>
                    <span>Restaurar dados iniciais</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
