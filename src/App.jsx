import { useState } from 'react'
import Proyectos from './pages/Proyectos.jsx'
import Tareas from './pages/Tareas.jsx'

export default function App() {
  const [vista, setVista] = useState('proyectos')

  return (
    <div className="app">
      <header className="app-header">
        <h1>Eva 2 — Proyectos y Tareas</h1>
        <nav className="app-nav">
          <button
            type="button"
            className={vista === 'proyectos' ? 'activo' : ''}
            onClick={() => setVista('proyectos')}
          >
            Caso 1: Proyectos
          </button>
          <button
            type="button"
            className={vista === 'tareas' ? 'activo' : ''}
            onClick={() => setVista('tareas')}
          >
            Caso 2: Tareas
          </button>
        </nav>
      </header>

      <main>
        {vista === 'proyectos' ? <Proyectos /> : <Tareas />}
      </main>
    </div>
  )
}
