import * as materiaService from '../services/materias.service.js';
import { sendNoContent, sendSuccess } from '../utils/api-response.js';
import {
  validateCreateMateria,
  validateMateriaId,
  validateMateriaListQuery,
  validatePatchMateria,
} from '../validators/materias.validator.js';

export async function listMaterias(request, response, next) {
  try {
    const filters = validateMateriaListQuery(request.query);
    const result = await materiaService.listMaterias(filters);
    return sendSuccess(response, result.data, 200, result.meta);
  } catch (error) {
    return next(error);
  }
}

export async function getMateria(request, response, next) {
  try {
    const id = validateMateriaId(request.params.id);
    const materia = await materiaService.getMateriaById(id);
    return sendSuccess(response, materia);
  } catch (error) {
    return next(error);
  }
}

export async function createMateria(request, response, next) {
  try {
    const payload = validateCreateMateria(request.body);
    const materia = await materiaService.createMateria(payload);
    return sendSuccess(response, materia, 201);
  } catch (error) {
    return next(error);
  }
}

export async function replaceMateria(request, response, next) {
  try {
    const id = validateMateriaId(request.params.id);
    const payload = validateCreateMateria(request.body);
    const materia = await materiaService.replaceMateria(id, payload);
    return sendSuccess(response, materia);
  } catch (error) {
    return next(error);
  }
}

export async function updateMateria(request, response, next) {
  try {
    const id = validateMateriaId(request.params.id);
    const payload = validatePatchMateria(request.body);
    const materia = await materiaService.updateMateria(id, payload);
    return sendSuccess(response, materia);
  } catch (error) {
    return next(error);
  }
}

export async function deleteMateria(request, response, next) {
  try {
    const id = validateMateriaId(request.params.id);
    await materiaService.deleteMateria(id);
    return sendNoContent(response);
  } catch (error) {
    return next(error);
  }
}