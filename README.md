# ReservaFácil

Painel ágil de gestão de reservas de loja, separação em prateleira com etiqueta e retirada rápida no balcão (MVP — US 01, dados 100% fictícios).

## Funcionalidades
* **Painel de Reservas (`DashboardView`):** visualização e acompanhamento das reservas da loja.
* **Nova Reserva (`NewReservationView`):** cadastro de novas reservas e organização de itens para separação.
* **Retirada no Balcão (`PickupView`):** fluxo rápido para conferência e entrega de pedidos retirados no balcão.
* **Persistência / Dados iniciais (`initialData.ts`):** dados iniciais fictícios para demonstração e uso imediato no navegador.

## Tecnologias
* **React 19** + **TypeScript**
* **Vite** (build e servidor de desenvolvimento)
* **Tailwind CSS v4**
* **Lucide React** e **Motion**

## Estrutura do Projeto
```text
src/
├── components/
│   ├── AppHeader.tsx
│   ├── BottomNav.tsx
│   ├── DashboardView.tsx
│   ├── NewReservationView.tsx
│   ├── PickupView.tsx
│   └── ResilientImage.tsx
├── data/
│   └── initialData.ts
├── App.tsx
├── index.css
├── main.tsx
└── types.ts
