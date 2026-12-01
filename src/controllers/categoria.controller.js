import {
  listarCategorias,
  buscarCategoriaPorId,
  insertarCategoria,
  actualizarCategoriaPorId,
  eliminarCategoriaPorId
} from "../models/categoria.model.js";

function leerId(req) {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}

function leerDatos(body, parcial = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { errores: { formulario: "Envía los datos de la categoría" } };
  }

  const { nombre, descripcion } = body;
  const datos = {};
  const errores = {};

  if (!parcial || nombre !== undefined) {
    if (typeof nombre !== "string" || !nombre.trim() || nombre.trim().length > 100) {
      errores.nombre = "Escribe un nombre de hasta 100 caracteres";
    } else {
      datos.nombre = nombre.trim();
    }
  }

  if (!parcial || descripcion !== undefined) {
    if (descripcion != null &&
        (typeof descripcion !== "string" || descripcion.trim().length > 255)) {
      errores.descripcion = "Escribe una descripción de hasta 255 caracteres";
    } else {
      datos.descripcion = descripcion?.trim() || null;
    }
  }

  if (parcial && nombre === undefined && descripcion === undefined) {
    errores.formulario = "Envía el nombre o la descripción";
  }

  return { datos, errores };
}

function responderError(res, error, mensaje) {
  if (error.code === "P2025") {
    return res.status(404).json({ error: "Categoría no encontrada" });
  }

  if (error.code === "P2002") {
    return res.status(409).json({
      errores: { nombre: "La categoría ya existe" }
    });
  }

  return res.status(500).json({ error: mensaje });
}

export async function obtenerCategorias(req, res) {
  try {
    return res.status(200).json(await listarCategorias());
  } catch {
    return res.status(500).json({ error: "Error al obtener las categorías" });
  }
}

export async function obtenerCategoriaPorId(req, res) {
  const id = leerId(req);
  if (id === null) return res.status(400).json({ error: "ID no válido" });

  try {
    const categoria = await buscarCategoriaPorId(id);
    if (!categoria) {
      return res.status(404).json({ error: "Categoría no encontrada" });
    }
    return res.status(200).json(categoria);
  } catch {
    return res.status(500).json({ error: "Error al obtener la categoría" });
  }
}

export async function crearCategoria(req, res) {
  const { datos, errores } = leerDatos(req.body);
  if (Object.keys(errores).length) return res.status(400).json({ errores });

  try {
    return res.status(201).json(await insertarCategoria(datos));
  } catch (error) {
    return responderError(res, error, "Error al crear la categoría");
  }
}

async function guardarCambios(req, res, parcial) {
  const id = leerId(req);
  if (id === null) return res.status(400).json({ error: "ID no válido" });

  const { datos, errores } = leerDatos(req.body, parcial);
  if (Object.keys(errores).length) return res.status(400).json({ errores });

  try {
    return res.status(200).json(await actualizarCategoriaPorId(id, datos));
  } catch (error) {
    return responderError(res, error, "Error al actualizar la categoría");
  }
}

export function reemplazarCategoria(req, res) {
  return guardarCambios(req, res, false);
}

export function editarCategoria(req, res) {
  return guardarCambios(req, res, true);
}

export async function borrarCategoria(req, res) {
  const id = leerId(req);
  if (id === null) return res.status(400).json({ error: "ID no válido" });

  try {
    await eliminarCategoriaPorId(id);
    return res.status(204).end();
  } catch (error) {
    if (error.code === "P2003") {
      return res.status(409).json({
        error: "No se puede eliminar una categoría con productos asociados"
      });
    }

    return responderError(res, error, "Error al eliminar la categoría");
  }
}