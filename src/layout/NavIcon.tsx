export function NavIcon({ to }: { to: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      {mark(to)}
    </svg>
  );
}

function mark(to: string) {
  switch (to) {
    case "/":
      return (
        <>
          <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
          <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
          <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
          <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
        </>
      );
    case "/inbox":
      return (
        <>
          <path d="M4 6h16v12H4z" />
          <path d="M4 13h4l2 3h4l2-3h4" />
        </>
      );
    case "/users":
      return (
        <>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 19c1.5-3 4-4.5 7-4.5S17.5 16 19 19" />
        </>
      );
    case "/kitchens":
      return (
        <>
          <path d="M4 11l8-7 8 7" />
          <path d="M6 10.5V20h12v-9.5" />
        </>
      );
    case "/orders":
      return (
        <>
          <path d="M7 4h10v16H7z" />
          <path d="M9 8h6M9 12h6M9 16h4" />
        </>
      );
    case "/dish-categories":
      return (
        <>
          <path d="M4 7h16M4 12h16M4 17h10" />
        </>
      );
    case "/cuisines":
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M8 12h8M12 8v8" />
        </>
      );
    case "/cities":
      return (
        <>
          <path d="M4 20V9l6-4 6 4v11" />
          <path d="M16 20V11l4-2v11" />
        </>
      );
    case "/topups":
      return (
        <>
          <rect x="3" y="7" width="18" height="12" rx="2" />
          <path d="M3 11h18" />
        </>
      );
    case "/payment-methods":
      return (
        <>
          <rect x="3" y="6" width="18" height="12" rx="2" />
          <path d="M7 12h4" />
        </>
      );
    case "/reports":
      return (
        <>
          <path d="M12 4l9 16H3z" />
          <path d="M12 10v4M12 16.5v.5" />
        </>
      );
    default:
      return (
        <>
          <circle cx="12" cy="12" r="8" />
        </>
      );
  }
}
