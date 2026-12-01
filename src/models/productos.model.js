import { prisma } from "../prisma.js";

export function listarProductos() {
  return prisma.productos.findMany({
    include: {
      categorias: { select: { nombre: true } }
    }
  });
}

export function buscarProductoPorId(id) {
  return prisma.productos.findUnique({
    where: { id },
    include: {
      categorias: { select: { nombre: true } }
    }
  });
}

export function insertarProducto(datos) {
  return prisma.productos.create({ data: datos });
}

export function actualizarProductoPorId(id, datos) {
  return prisma.productos.update({ where: { id }, data: datos });
}

export function eliminarProductoPorId(id) {
  return prisma.productos.delete({ where: { id } });
}