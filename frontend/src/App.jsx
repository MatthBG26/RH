import { useState } from 'react';
import EmployesPage from './pages/EmployesPage';
import CongesPage from './pages/CongesPage';
import PaiePage from './pages/PaiePage';
import './App.css';

function App() {
  const [page, setPage] = useState('employes');

  return (
    <div className="app">
      <header className="topbar">
        <span className="topbar-brand">SIRH</span>
        <span className="topbar-tag">Systeme d'information RH</span>
        <nav className="topbar-nav">
          <button
            className={page === 'employes' ? 'nav-link active' : 'nav-link'}
            onClick={() => setPage('employes')}
          >
            Employes
          </button>
          <button
            className={page === 'conges' ? 'nav-link active' : 'nav-link'}
            onClick={() => setPage('conges')}
          >
            Conges
          </button>
          <button
            className={page === 'paie' ? 'nav-link active' : 'nav-link'}
            onClick={() => setPage('paie')}
          >
            Paie
          </button>
        </nav>
      </header>
      <main>
        {page === 'employes' && <EmployesPage />}
        {page === 'conges' && <CongesPage />}
        {page === 'paie' && <PaiePage />}
      </main>
    </div>
  );
}

export default App;
