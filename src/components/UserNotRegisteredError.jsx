import React from 'react';

const UserNotRegisteredError = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen" style={{ background: "var(--bg-primary)" }}>
      <div className="max-w-md w-full p-8 rounded-lg" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4 gradient-text">Acesso Restrito</h1>
          <p style={{ color: "var(--text-secondary)" }}>
            Você não está registrado para usar esta aplicação. Entre em contato com o administrador.
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserNotRegisteredError;
