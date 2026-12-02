import type { PickupLogEntry, Reservation } from '../types';

export const LOGO_URL = './icon.svg';

export const FLORAL_DRESS_IMAGE_1 =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBKko2IJ17n8MQ3ylijQdNRyh9iCEbK4W_T6FLbTLZEG_rWZqCz-oFXigq3swvQbEXDxuzkW7Su1DIrmQ08ictqBuBVnnBa1mpo4GOw6PC0tuALOFh6pfPPhlr7xe57KUirWNdbRr3SOcRN4xAq_Xx3t0a-G07tvL_VdFXmN6U4KumHw8mVXgDqzcgl66uXgLgrpf3SrfDsX5bSSfnrFVfy_BISH-hIucg7lAZagAQ';

export const FLORAL_DRESS_IMAGE_2 =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCMAJAFniaPixG3dVu61gK_-2e6NfR6U0TJolcpbx1Zbc3FwHpwD49gskK3tbHXwCe-QZoIX2FAexK8FmtghAUyIXTWRIaoFRypOVZ3jZQLAKV-d8RQDGH4s1iPkqoMpvRq42qXI52f7MHvlf29D0NOiXsmwYgN4fXBuph5T46AKGkCiyqYC6OjVe7WAiszns3b5SUOT9FhPOUtXCpUOsHxckX5jroJTy5SKzRvt8c';

export const SHELF_OPTIONS = [
  'Espaço de Reservas • Prateleira 1',
  'Espaço de Reservas • Prateleira 2',
  'Espaço de Reservas • Prateleira 3',
  'Balcão Principal • Gaveta A',
];

export const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: 'res-r012',
    code: 'R-012',
    productName: 'Vestido floral M',
    clientName: 'CLIENTE P1',
    shelfLocation: 'Espaço de Reservas • Prateleira 1',
    deadlineOption: 'hoje-18h',
    deadlineLabel: 'Hoje às 18:00',
    status: 'expiring_today',
    origin: 'WhatsApp',
    imageUrl: FLORAL_DRESS_IMAGE_1,
    createdAt: 'Ontem, 15:20',
  },
  {
    id: 'res-r014',
    code: 'R-014',
    productName: 'Vestido floral M',
    clientName: 'Cliente P1',
    shelfLocation: 'Espaço de Reservas • Prateleira 1',
    deadlineOption: 'amanha-14h',
    deadlineLabel: 'Amanhã às 18:00',
    status: 'waiting',
    origin: 'WhatsApp',
    imageUrl: FLORAL_DRESS_IMAGE_2,
    createdAt: 'Hoje, 09:40',
  },
  {
    id: 'res-r013',
    code: 'R-013',
    productName: 'Conjunto alfaiataria bege P',
    clientName: 'CLIENTE P3',
    shelfLocation: 'Espaço de Reservas • Prateleira 2',
    deadlineOption: 'amanha-14h',
    deadlineLabel: 'Amanhã às 14:00',
    status: 'waiting',
    origin: 'WhatsApp',
    createdAt: 'Hoje, 09:15',
  },
  {
    id: 'res-r010',
    code: 'R-010',
    productName: 'Jaqueta jeans oversized G',
    clientName: 'CLIENTE P4',
    shelfLocation: 'Espaço de Reservas • Prateleira 3',
    deadlineOption: 'hoje-18h',
    deadlineLabel: 'Venceu ontem às 18:00',
    status: 'expired',
    origin: 'Balcão',
    createdAt: 'Anteontem, 11:05',
  },
];

export const INITIAL_PICKUP_LOG: PickupLogEntry[] = [
  {
    id: 'log-r009',
    code: 'R-009',
    productName: 'Blusa de linho',
    clientName: 'Cód. P2',
    shelfLocation: 'Espaço de Reservas • Prateleira 2',
    pickupDuration: '0:20',
    timeStr: '10:45',
  },
];
