export default function CornerSpeedLines() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Garis kecepatan kiri atas */}
      <svg
        className="absolute -left-6 -top-4 h-32 w-40 sm:h-44 sm:w-56"
        viewBox="0 0 220 180"
        fill="none"
      >
        <polygon points="0,0 135,0 0,88" fill="#0B4DA2" />
        <polygon points="145,0 165,0 0,108 0,95" fill="#F7941D" />
        <polygon points="175,0 190,0 0,124 0,115" fill="#FFC93C" />
        <polygon points="0,132 198,0 206,0 0,138" fill="#0B4DA2" opacity="0.4" />
      </svg>

      {/* Garis kecepatan kanan atas */}
      <svg
        className="absolute -right-6 -top-4 h-32 w-40 sm:h-44 sm:w-56"
        viewBox="0 0 220 180"
        fill="none"
      >
        <polygon points="220,0 85,0 220,88" fill="#0B4DA2" />
        <polygon points="75,0 55,0 220,108 220,95" fill="#F7941D" />
        <polygon points="45,0 30,0 220,124 220,115" fill="#FFC93C" />
        <polygon points="220,132 22,0 14,0 220,138" fill="#0B4DA2" opacity="0.4" />
      </svg>

      {/* Garis kecepatan kanan bawah */}
      <svg
        className="absolute -bottom-8 -right-8 h-32 w-44 opacity-60 sm:h-44 sm:w-60"
        viewBox="0 0 240 160"
        fill="none"
      >
        <polygon points="240,160 110,160 240,68" fill="#0B4DA2" />
        <polygon points="98,160 76,160 240,48 240,60" fill="#F7941D" />
        <polygon points="64,160 50,160 240,34 240,42" fill="#FFC93C" />
      </svg>
    </div>
  );
}
