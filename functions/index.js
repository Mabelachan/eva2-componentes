const { onCall, HttpsError } = require('firebase-functions/v2/https')

function getDb() {
  const { initializeApp, getApps } = require('firebase-admin/app')
  const { getFirestore } = require('firebase-admin/firestore')

  if (getApps().length === 0) {
    initializeApp()
  }

  return getFirestore()
}

async function eliminarDocumento(coleccion, id) {
  if (!id) {
    throw new HttpsError('invalid-argument', 'Falta el id.')
  }

  await getDb().collection(coleccion).doc(id).delete()
  return { ok: true }
}

exports.eliminarProyecto = onCall(
  { region: 'us-central1', invoker: 'public' },
  async (request) => eliminarDocumento('proyectos', request.data && request.data.id)
)

exports.eliminarTarea = onCall(
  { region: 'us-central1', invoker: 'public' },
  async (request) => eliminarDocumento('tareas', request.data && request.data.id)
)
