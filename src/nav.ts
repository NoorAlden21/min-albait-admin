export type NavItem = {
  to: string;
  label: string;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const navGroups: NavGroup[] = [
  {
    label: "Home",
    items: [
      { to: "/", label: "Overview" },
      { to: "/inbox", label: "Inbox" },
    ],
  },
  {
    label: "People",
    items: [{ to: "/users", label: "Users" }],
  },
  {
    label: "Kitchens",
    items: [
      { to: "/kitchens", label: "Kitchens" },
      { to: "/orders", label: "Orders" },
    ],
  },
  {
    label: "Catalog",
    items: [
      { to: "/dish-categories", label: "Dish categories" },
      { to: "/cuisines", label: "Cuisines" },
    ],
  },
  {
    label: "Locations",
    items: [{ to: "/cities", label: "Cities" }],
  },
  {
    label: "Wallet",
    items: [
      { to: "/topups", label: "Top-ups" },
      { to: "/payment-methods", label: "Payment methods" },
    ],
  },
  {
    label: "Support",
    items: [
      { to: "/reports", label: "Reports" },
      { to: "/report-categories", label: "Report categories" },
    ],
  },
];
