import { 
  listarProductos, 
  buscarProductoPorId,  
  insertarProducto, 
  actualizarProductoPorId, 
  eliminarProductoPorId
} from "../models/productos.model.js";

import { validarProducto } from "../validaciones.js";


function leerId(req) {
  const id = Number(req.params.id);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function conNombreDeCategoria({ categorias, ...producto }) {
  return { ...producto, categoria: categorias.nombre };
}

function prepararDatos(body, parcial = false) {
  const datos = {};
  const campos = {
    nombre: valor => valor.trim(),
    descripcion: valor => valor?.trim() || null,
    precio: Number,
    stock: Number,
    foto: valor => valor?.trim() || null,
    categoria_id: Number
  };

  for (const [campo, convertir] of Object.entries(campos)) {
    if (Object.hasOwn(body, campo)) {
      datos[campo] = convertir(body[campo]);
    } else if (!parcial && (campo === "descripcion" || campo === "foto")) {
      datos[campo] = null;
    }
  }

  return datos;
}

export async function obtenerProductos(req, res) {
  try {
    const productos = await listarProductos();
    return res.status(200).json(productos.map(conNombreDeCategoria));
  } catch {
    return res.status(500).json({ error: "Error al obtener los productos" });
  }
}

export async function obtenerProductoPorId(req, res) {
  const id = leerId(req);
  if (id === null) {
    return res.status(400).json({ error: "ID no válido" });
  }

  try {
    const producto = await buscarProductoPorId(id);
    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    return res.status(200).json(conNombreDeCategoria(producto));
  } catch {
    return res.status(500).json({ error: "Error al obtener el producto" });
  }
}

export async function crearProducto(req, res) {
  const errores = validarProducto(req.body);
  if (Object.keys(errores).length > 0) {
    return res.status(400).json({ errores });
  }

  try {
    const producto = await insertarProducto(prepararDatos(req.body));
    return res.status(201).json({ ...producto, precio: Number(producto.precio) });
  } catch (error) {
    if (error.code === "P2003") {
      return res.status(400).json({
        errores: { categoria_id: "La categoría no existe" }
      });
    }

    return res.status(500).json({ error: "Error al crear el producto" });
  }
}

async function guardarCambios(req, res, parcial) {
  const id = leerId(req);
  if (id === null) {
    return res.status(400).json({ error: "ID no válido" });
  }

  const errores = validarProducto(req.body, { parcial });
  if (Object.keys(errores).length > 0) {
    return res.status(400).json({ errores });
  }

  try {
    const producto = await actualizarProductoPorId(
      id,
      prepararDatos(req.body, parcial)
    );
    return res.status(200).json(producto);
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    if (error.code === "P2003") {
      return res.status(400).json({
        errores: { categoria_id: "La categoría no existe" }
      });
    }

    return res.status(500).json({ error: "Error al actualizar el producto" });
  }
}

export function reemplazarProducto(req, res) {
  return guardarCambios(req, res, false);
}

export function editarProducto(req, res) {
  return guardarCambios(req, res, true);
}

export async function borrarProducto(req, res) {
  const id = leerId(req);
  if (id === null) {
    return res.status(400).json({ error: "ID no válido" });
  }

  try {
    await eliminarProductoPorId(id);
    return res.status(204).end();
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    return res.status(500).json({ error: "Error al eliminar el producto" });
  }
}