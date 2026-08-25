import { useEffect, useRef, useState } from 'react'
import SimpleReactValidator from 'simple-react-validator'
import { addDoc, collection, onSnapshot } from 'firebase/firestore'
import { httpsCallable } from 'firebase/functions'
import { obtenerDatosSimulados } from '../api.js'
import { db, functions } from '../firebase.js'
import TareaItem from '../components/TareaItem.jsx'

export default function Tareas() {
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [tareas, setTareas] = useState([])
  const [nombre, setNombre] = useState('')
  const [fechaLimite, setFechaLimite] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [, forzarRender] = useState(0)

  const validator = useRef(
    new SimpleReactValidator({
      messages: {
        required: 'Este campo es obligatorio.',
      },
      validators: {
        fecha: {
          message: 'Ingresa una fecha válida.',
          rule: (valor) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
              return false
            }
            return !Number.isNaN(Date.parse(valor))
          },
        },
      },
    })
  )

  useEffect(() => {
    const cancelar = onSnapshot(
      collection(db, 'tareas'),
      (snapshot) => {
        const lista = snapshot.docs.map((documento) => ({
          id: documento.id,
          ...documento.data(),
        }))
        setTareas(lista)
        setCargando(false)
      },
      () => {
        setCargando(false)
        setError('No se pudo leer Firestore.')
      }
    )

    return () => cancelar()
  }, [])

  const handleSubmit = async (evento) => {
    evento.preventDefault()

    if (!validator.current.allValid()) {
      validator.current.showMessages()
      forzarRender((n) => n + 1)
      return
    }

    try {
      setError('')
      setGuardando(true)

      const datosApi = await obtenerDatosSimulados()

      await addDoc(collection(db, 'tareas'), {
        nombre: nombre.trim(),
        fechaLimite,
        datosApi,
      })

      setNombre('')
      setFechaLimite('')
      validator.current.hideMessages()
      setMostrarFormulario(false)
    } catch {
      setError('No se pudo guardar. Revisa la API o Firestore.')
    } finally {
      setGuardando(false)
    }
  }

  const eliminarTarea = async (id) => {
    try {
      setError('')
      const llamarEliminar = httpsCallable(functions, 'eliminarTarea')
      await llamarEliminar({ id })
    } catch {
      setError('No se pudo eliminar la tarea.')
    }
  }

  return (
    <section className="panel">
      <h2>Caso 2: Tareas</h2>

      {!mostrarFormulario && (
        <button type="button" onClick={() => setMostrarFormulario(true)}>
          Agregar Tarea
        </button>
      )}

      {mostrarFormulario && (
        <form onSubmit={handleSubmit}>
          <label>
            Nombre de la tarea
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
            <span className="sr-error">
              {validator.current.message('nombre', nombre, 'required')}
            </span>
          </label>

          <label>
            Fecha límite
            <input
              type="date"
              value={fechaLimite}
              onChange={(e) => setFechaLimite(e.target.value)}
            />
            <span className="sr-error">
              {validator.current.message('fechaLimite', fechaLimite, 'required|fecha')}
            </span>
          </label>

          <button type="submit" disabled={guardando}>
            {guardando ? 'Guardando...' : 'Guardar tarea'}
          </button>
        </form>
      )}

      {error && <p className="sr-error">{error}</p>}

      {cargando ? (
        <p className="vacio">Cargando tareas...</p>
      ) : tareas.length === 0 ? (
        <p className="vacio">No hay tareas pendientes</p>
      ) : (
        <ul className="lista">
          {tareas.map((tarea) => (
            <li key={tarea.id}>
              <TareaItem tarea={tarea} onEliminar={eliminarTarea} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
