import { Fragment } from 'react'

export default function TareaItem({ tarea, onEliminar }) {
  return (
    <Fragment>
      <h3>{tarea.nombre}</h3>
      <p>Fecha límite: {tarea.fechaLimite}</p>
      {tarea.datosApi && (
        <p>Prioridad sugerida (API): {tarea.datosApi.prioridadSugerida}</p>
      )}
      <button type="button" className="peligro" onClick={() => onEliminar(tarea.id)}>
        Eliminar
      </button>
    </Fragment>
  )
}
