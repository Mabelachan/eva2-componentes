import axios from 'axios'

export async function obtenerDatosSimulados() {
  const id = Math.floor(Math.random() * 100) + 1
  const respuesta = await axios.get(
    `https://jsonplaceholder.typicode.com/posts/${id}`
  )

  return {
    tituloApi: respuesta.data.title,
    userId: respuesta.data.userId,
    prioridadSugerida: ['Baja', 'Media', 'Alta'][respuesta.data.userId % 3],
  }
}
