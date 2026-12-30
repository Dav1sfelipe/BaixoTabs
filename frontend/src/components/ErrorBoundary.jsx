import { Component } from 'react';

export class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="text-2xl font-bold">Algo saiu do tom</h1>
        <p className="max-w-md text-muted">Não foi possível mostrar esta página. Recarregue para tentar novamente.</p>
        <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
          Recarregar
        </button>
      </main>
    );
  }
}
