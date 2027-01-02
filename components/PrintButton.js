'use client';

// Palette: #A77B68 #EFC0AB #FFF8F1 #261E1C #D9BBA8
const GOLD = '#EFC0AB'; // buttons
const INK = '#261E1C';  // deep purple text on gold

export default function PrintButton({ label = 'Print / Save as PDF' }) {
  return (
    <div className="text-center mt-6 print:hidden">
      <button
        onClick={() => window.print()}
        className="rounded-full px-7 py-2.5 text-sm font-semibold tracking-wide transition hover:brightness-95"
        style={{ background: GOLD, color: INK }}
      >
        {label}
      </button>
    </div>
  );
}