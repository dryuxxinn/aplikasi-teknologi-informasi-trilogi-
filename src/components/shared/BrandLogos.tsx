interface LogoProps {
  className?: string;
}

/** Portal Tugas ATI — Modular 2x2 hub emblem (Midnight Navy + Electric Blue) */
export function PortalLogo({ className = "h-9 w-9" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      width="36"
      height="36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="36" height="36" rx="9" fill="#0F172A" />
      <rect x="8" y="8" width="8.5" height="8.5" rx="2" fill="#FFFFFF" />
      <rect x="19.5" y="8" width="8.5" height="8.5" rx="2" fill="#2563EB" />
      <rect x="8" y="19.5" width="8.5" height="8.5" rx="2" fill="#94A3B8" />
      <rect x="19.5" y="19.5" width="8.5" height="8.5" rx="2" fill="#FFFFFF" />
    </svg>
  );
}

/** SINGROUP — Architectural corporate monogram (Corporate Navy + Action Blue) */
export function SingroupLogo({ className = "h-9 w-9" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      width="36"
      height="36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="36" height="36" rx="9" fill="#1D4268" />
      <path
        d="M11 13.5C11 11.567 12.567 10 14.5 10H24V14.5H15.5V16.5H21.5C23.433 16.5 25 18.067 25 20V22.5C25 24.433 23.433 26 21.5 26H12V21.5H20.5V19.5H14.5C12.567 19.5 11 17.933 11 16V13.5Z"
        fill="#FFFFFF"
      />
      <rect x="21" y="10" width="4" height="4.5" fill="#93C5FD" />
    </svg>
  );
}

/** SIN STORE — Precision gaming gear & top-up emblem (Commerce Blue + Orange spark) */
export function SinStoreLogo({ className = "h-9 w-9" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      width="36"
      height="36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="36" height="36" rx="9" fill="#3478C8" />
      <path
        d="M18 7L27.5 12.5V23.5L18 29L8.5 23.5V12.5L18 7Z"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M18 12.5L22.5 18L18 23.5L13.5 18L18 12.5Z"
        fill="#F29A52"
      />
    </svg>
  );
}

/** SIN Inventory — Isometric warehouse cube mark (Operations Blue) */
export function InventoryLogo({ className = "h-9 w-9" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      width="36"
      height="36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="36" height="36" rx="9" fill="#3478C8" />
      <path
        d="M18 8L27 13V23L18 28L9 23V13L18 8Z"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M9 13L18 18L27 13"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M18 18V28" stroke="#FFFFFF" strokeWidth="2" />
    </svg>
  );
}

/** Trilogi Digital Library — Open book architectural mark (Sage + Forest) */
export function LibraryLogo({ className = "h-9 w-9" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      width="36"
      height="36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="36" height="36" rx="9" fill="#DCE9E2" />
      <path
        d="M9 11.5C9 10.672 9.672 10 10.5 10H15.5C16.881 10 18 11.119 18 12.5V26C18 24.895 17.105 24 16 24H10.5C9.672 24 9 23.328 9 22.5V11.5Z"
        fill="#173B35"
      />
      <path
        d="M27 11.5C27 10.672 26.328 10 25.5 10H20.5C19.119 10 18 11.119 18 12.5V26C18 24.895 18.895 24 20 24H25.5C26.328 24 27 23.328 27 22.5V11.5Z"
        fill="#24564B"
      />
    </svg>
  );
}

/** SIN Tix — Perforated event ticket stub mark (Electric Blue + Violet) */
export function SinTixLogo({ className = "h-9 w-9" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      width="36"
      height="36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="36" height="36" rx="9" fill="#3B82F6" />
      <path
        d="M8 13C8 11.895 8.895 11 10 11H26C27.105 11 28 11.895 28 13V15.5C26.619 15.5 25.5 16.619 25.5 18C25.5 19.381 26.619 20.5 28 20.5V23C28 24.105 27.105 25 26 25H10C8.895 25 8 24.105 8 23V20.5C9.381 20.5 10.5 19.381 10.5 18C10.5 16.619 9.381 15.5 8 15.5V13Z"
        fill="#FFFFFF"
      />
      <line
        x1="21"
        y1="12.5"
        x2="21"
        y2="23.5"
        stroke="#7656D6"
        strokeWidth="2"
        strokeDasharray="2.5 2.5"
      />
    </svg>
  );
}
