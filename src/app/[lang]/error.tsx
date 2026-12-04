"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-x grid min-h-[70vh] place-items-center pt-[var(--header-h)] text-center">
      <div>
        <h1 className="text-title font-medium text-forest">Une erreur est survenue · حدث خطأ</h1>
        <button type="button" onClick={reset} className="mt-6 bg-forest px-6 py-3 text-sm font-semibold text-ivory">Réessayer · أعد المحاولة</button>
      </div>
    </div>
  );
}
