import * as materiaRepository from '../repositories/materias.repository.js';
import { HttpError } from '../utils/http-error.js';

export async function listMaterias(filters) {
  const { materias, total } = await materiaRepository.findAll(filters);
  return {
    data: materias,
    meta: {
      page: filters.page,
      limit: filters.limit,
      total,
      pages: Math.ceil(total / filters.limit),
    },
  };
}

export async function getMateriaById(id) {
  const materia = await materiaRepository.findById(id);
  if (!materia) {
    throw new HttpError(404, 'MATERIA_NOT_FOUND', 'La materia no fue encontrada.');
  }
  return materia;
}

export async function createMateria(materia) {
  return materiaRepository.create(materia);
}

export async function replaceMateria(id, materia) {
  await getMateriaById(id);
  return materiaRepository.replace(id, materia);
}

export async function updateMateria(id, changes) {
  await getMateriaById(id);
  return materiaRepository.patch(id, changes);
}

export async function deleteMateria(id) {
  await getMateriaById(id);
  await materiaRepository.remove(id);
}