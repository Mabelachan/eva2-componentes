import { useEffect, useRef, useState } from 'react'
import SimpleReactValidator from 'simple-react-validator'
import { addDoc, collection, onSnapshot } from 'firebase/firestore'
import { httpsCallable } from 'firebase/functions'
import { obtenerDatosSimulados } from '../api.js'
import { db, functions } from '../firebase.js'
import ProyectoItem from '../components/ProyectoItem.jsx'

export default function Proyectos() {
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [proyectos, setProyectos] = useState([])
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [, forzarRender] = useState(0)

  const validator = useRef(
    new SimpleReactValidator({
      messages: {
        required: 'Este campo es obligatorio.',
        min: 'Debe tener al menos :min caracteres.',
      },
    })
  )

  useEffect(() => {
    const cancelar = onSnapshot(
      collection(db, 'proyectos'),
      (snapshot) => {
        const lista = snapshot.docs.map((documento) => ({
          id: documento.id,
          ...documento.data(),
        }))
        setProyectos(lista)
        setCargando(false)
      },
      () => {
        setCargando(false)
        setError('No se pudo leer Firestore. Revisa que la base de datos esté creada en modo de prueba.')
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

      await addDoc(collection(db, 'proyectos'), {
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        datosApi,
      })

      setNombre('')
      setDescripcion('')
      validator.current.hideMessages()
      setMostrarFormulario(false)
    } catch {
      setError('No se pudo guardar. Revisa la API o Firestore.')
    } finally {
      setGuardando(false)
    }
  }

  const eliminarProyecto = async (id) => {
    try {
      setError('')
      const llamarEliminar = httpsCallable(functions, 'eliminarProyecto')
      await llamarEliminar({ id })
    } catch {
      setError('No se pudo eliminar. Si aún no despliegas Functions, el botón fallará.')
    }
  }

  return (
    <section className="panel">
      <h2>Caso 1: Proyectos</h2>

      {!mostrarFormulario && (
        <button type="button" onClick={() => setMostrarFormulario(true)}>
          Agregar Proyecto
        </button>
      )}

      {mostrarFormulario && (
        <form onSubmit={handleSubmit}>
          <label>
            Nombre del proyecto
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
            Descripción
            <textarea
              rows="3"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
            <span className="sr-error">
              {validator.current.message('descripcion', descripcion, 'required|min:10')}
            </span>
          </label>

          <button type="submit" disabled={guardando}>
            {guardando ? 'Guardando...' : 'Guardar proyecto'}
          </button>
        </form>
      )}

      {error && <p className="sr-error">{error}</p>}

      {cargando ? (
        <p className="vacio">Cargando proyectos...</p>
      ) : proyectos.length === 0 ? (
        <p className="vacio">No hay proyectos</p>
      ) : (
        <ul className="lista">
          {proyectos.map((proyecto) => (
            <li key={proyecto.id}>
              <ProyectoItem proyecto={proyecto} onEliminar={eliminarProyecto} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
