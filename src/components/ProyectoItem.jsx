import { Fragment } from 'react'

export default function ProyectoItem({ proyecto, onEliminar }) {
  return (
    <Fragment>
      <h3>{proyecto.nombre}</h3>
      <p>{proyecto.descripcion}</p>
      {proyecto.datosApi && (
        <p>
          Extra (API): usuario {proyecto.datosApi.userId} — {proyecto.datosApi.tituloApi}
        </p>
      )}
      <button type="button" className="peligro" onClick={() => onEliminar(proyecto.id)}>
        Eliminar
      </button>
    </Fragment>
  )
}
