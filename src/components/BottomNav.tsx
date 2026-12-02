import type { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: 'inicio', label: 'Início', icon: 'dashboard' },
  { id: 'reservar', label: 'Reservar', icon: 'add_circle' },
  { id: 'retirada', label: 'Retirada', icon: 'shopping_bag' },
];

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Navegação inferior"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-50 pb-safe bg-surface/95 backdrop-blur-xl border-t border-outline-variant/25 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]"
    >
      <div className="grid grid-cols-3 items-center h-16 px-1">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-w-[56px] min-h-[48px] px-1 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 ${
                isActive
                  ? 'text-primary font-bold'
                  : 'text-on-surface-variant font-semibold hover:text-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[24px] ${
                  isActive ? 'material-symbols-filled' : ''
                }`}
              >
                {tab.icon}
              </span>
              <span className="text-[13px] leading-none mt-1 tracking-tight whitespace-nowrap shrink-0">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
