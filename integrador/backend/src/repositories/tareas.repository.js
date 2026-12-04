import { pool } from '../config/database.js';

function mapRowToTarea(row) {
  const fechaStr =
    row.fecha_entrega instanceof Date
      ? row.fecha_entrega.toISOString().slice(0, 10)
      : String(row.fecha_entrega).slice(0, 10);

  return {
    id: row.id,
    usuarioId: row.usuario_id,
    materiaId: row.materia_id,
    materiaNombre: row.materia_nombre ?? null,
    materiaColor: row.materia_color ?? null,
    titulo: row.titulo,
    fechaEntrega: fechaStr,
    prioridad: row.prioridad,
    cargaHoras: row.carga_horas,
    estado: row.estado,
  };
}

export async function findAllTareas() {
  const [rows] = await pool.query(`
    SELECT
      t.id,
      t.usuario_id,
      t.materia_id,
      t.titulo,
      t.fecha_entrega,
      t.prioridad,
      t.carga_horas,
      t.estado,
      m.nombre AS materia_nombre,
      m.color AS materia_color
    FROM tareas t
    LEFT JOIN materias m ON m.id = t.materia_id
    ORDER BY t.fecha_entrega ASC, t.id DESC
  `);
  return rows.map(mapRowToTarea);
}

export async function findTareaById(id) {
  const [rows] = await pool.query(
    `
    SELECT
      t.id,
      t.usuario_id,
      t.materia_id,
      t.titulo,
      t.fecha_entrega,
      t.prioridad,
      t.carga_horas,
      t.estado,
      m.nombre AS materia_nombre,
      m.color AS materia_color
    FROM tareas t
    LEFT JOIN materias m ON m.id = t.materia_id
    WHERE t.id = ?
    `,
    [id]
  );
  return rows[0] ? mapRowToTarea(rows[0]) : null;
}

export async function insertTarea(tarea) {
  const [result] = await pool.query(
    `
    INSERT INTO tareas (usuario_id, materia_id, titulo, fecha_entrega, prioridad, carga_horas, estado)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    [
      tarea.usuarioId,
      tarea.materiaId,
      tarea.titulo,
      tarea.fechaEntrega,
      tarea.prioridad,
      tarea.cargaHoras,
      tarea.estado,
    ]
  );
  return findTareaById(result.insertId);
}

export async function updateTareaById(id, changes) {
  const fields = [];
  const values = [];

  if (changes.materiaId !== undefined) {
    fields.push("materia_id = ?");
    values.push(changes.materiaId);
  }
  if (changes.titulo !== undefined) {
    fields.push("titulo = ?");
    values.push(changes.titulo);
  }
  if (changes.fechaEntrega !== undefined) {
    fields.push("fecha_entrega = ?");
    values.push(changes.fechaEntrega);
  }
  if (changes.prioridad !== undefined) {
    fields.push("prioridad = ?");
    values.push(changes.prioridad);
  }
  if (changes.cargaHoras !== undefined) {
    fields.push("carga_horas = ?");
    values.push(changes.cargaHoras);
  }
  if (changes.estado !== undefined) {
    fields.push("estado = ?");
    values.push(changes.estado);
  }

  if (fields.length === 0) return findTareaById(id);

  values.push(id);
  await pool.query(`UPDATE tareas SET ${fields.join(", ")} WHERE id = ?`, values);
  return findTareaById(id);
}

export async function deleteTareaById(id) {
  const [result] = await pool.query("DELETE FROM tareas WHERE id = ?", [id]);
  return result.affectedRows > 0;
}