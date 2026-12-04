import * as tareasService from "../services/tareas.service.js";
import { validateCreateTarea, validateUpdateTarea } from "../validators/tareas.validator.js";

export async function getTareas(req, res, next) {
  try {
    const data = await tareasService.listarTareas();
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

export async function getTareaById(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "ID inválido" });
    }
    const tarea = await tareasService.obtenerTarea(id);
    if (!tarea) {
      return res.status(404).json({ error: "Tarea no encontrada" });
    }
    res.json({ data: tarea });
  } catch (err) {
    next(err);
  }
}

export async function createTarea(req, res, next) {
  try {
    const check = validateCreateTarea(req.body);
    if (!check.isValid) {
      return res.status(400).json({ errors: check.errors });
    }
    const created = await tareasService.crearTarea(check.value);
    res.status(201).json({ data: created });
  } catch (err) {
    next(err);
  }
}

export async function updateTarea(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "ID inválido" });
    }
    const check = validateUpdateTarea(req.body);
    if (!check.isValid) {
      return res.status(400).json({ errors: check.errors });
    }
    const updated = await tareasService.actualizarTarea(id, check.data);
    if (!updated) {
      return res.status(404).json({ error: "Tarea no encontrada" });
    }
    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteTarea(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "ID inválido" });
    }
    const deleted = await tareasService.eliminarTarea(id);
    if (!deleted) {
      return res.status(404).json({ error: "Tarea no encontrada" });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}