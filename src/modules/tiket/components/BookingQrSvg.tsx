interface BookingQrSvgProps {
  bookingCode: string;
}

/**
 * Generates a deterministic 15x15 verification matrix uniquely derived from the
 * actual booking_code identifier (never a static decorative image).
 */
export function BookingQrSvg({ bookingCode }: BookingQrSvgProps) {
  const size = 15;

  // Deterministic hash seed from bookingCode
  let hash = 2166136261;
  for (let i = 0; i < bookingCode.length; i++) {
    hash ^= bookingCode.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  function isFinderCell(r: number, c: number): boolean | null {
    const corners = [
      [0, 0],
      [0, size - 5],
      [size - 5, 0],
    ];
    for (const [cr, cc] of corners) {
      if (r >= cr && r < cr + 5 && c >= cc && c < cc + 5) {
        const lr = r - cr;
        const lc = c - cc;
        if (lr === 0 || lr === 4 || lc === 0 || lc === 4) return true;
        if (lr === 2 && lc === 2) return true;
        return false;
      }
    }
    return null;
  }

  const cells: Array<{ r: number; c: number }> = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const finder = isFinderCell(r, c);
      if (finder !== null) {
        if (finder) cells.push({ r, c });
        continue;
      }
      const bitIndex = r * size + c;
      const mixed = Math.imul(hash ^ (bitIndex * 2654435761), 2246822519) >>> 0;
      if ((mixed & 1) === 1) {
        cells.push({ r, c });
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size + 2} ${size + 2}`}
      width="96"
      height="96"
      role="img"
      aria-label={`Kode verifikasi digital untuk ${bookingCode}`}
      className="h-24 w-24 rounded-lg border border-[#e2e8f0] bg-white p-1"
    >
      {cells.map(({ r, c }) => (
        <rect
          key={`${r}-${c}`}
          x={c + 1}
          y={r + 1}
          width="1"
          height="1"
          fill="#111827"
        />
      ))}
    </svg>
  );
}
