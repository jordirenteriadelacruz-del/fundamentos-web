import * as tareasRepo from "../repositories/tareas.repository.js";

export async function listarTareas() {
  return tareasRepo.findAllTareas();
}

export async function obtenerTarea(id) {
  return tareasRepo.findTareaById(id);
}

export async function crearTarea(data) {
  return tareasRepo.insertTarea(data);
}

export async function actualizarTarea(id, changes) {
  const existing = await tareasRepo.findTareaById(id);
  if (!existing) return null;
  return tareasRepo.updateTareaById(id, changes);
}

export async function eliminarTarea(id) {
  return tareasRepo.deleteTareaById(id);
}