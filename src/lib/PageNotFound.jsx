import { useLocation } from 'react-router-dom';

export default function PageNotFound() {
  const location = useLocation();
  const pageName = location.pathname.substring(1);

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "var(--bg-primary)" }}>
      <div className="max-w-md w-full text-center space-y-6">
        <h1 className="text-7xl font-light" style={{ color: "var(--text-muted)" }}>404</h1>
        <h2 className="text-2xl font-medium" style={{ color: "var(--text-primary)" }}>Página não encontrada</h2>
        <p style={{ color: "var(--text-secondary)" }}>
          A página <strong>"{pageName}"</strong> não existe nesta aplicação.
        </p>
        <button
          onClick={() => window.location.href = '/'}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-white rounded-lg"
          style={{ background: "linear-gradient(135deg, #7c3aed, #3b82f6)" }}
        >
          Ir para o início
        </button>
      </div>
    </div>
  );
}
