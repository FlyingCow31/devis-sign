export default function SignedPage() {
  return (
    <>
      <header className="border-b-2 border-text bg-surface">
        <div className="mx-auto max-w-4xl px-4 py-3">
          <p className="font-bold">Signature de devis</p>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto max-w-2xl px-4 py-16">
        <div className="panel bg-success-soft text-center">
          <p aria-hidden="true" className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full border-2 border-text bg-surface text-3xl">
            ✓
          </p>
          <h1 className="text-3xl font-bold">Signature indisponible</h1>
          <p className="mt-3 text-lg">
            La signature nécessite un serveur, dont l’accès est actuellement désactivé.
          </p>
        </div>
      </main>
    </>
  );
}
