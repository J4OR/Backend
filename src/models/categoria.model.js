import { prisma } from "../prisma.js";

export function listarCategorias() {
  return prisma.categorias.findMany();
}

export function buscarCategoriaPorId(id) {
  return prisma.categorias.findUnique({ where: { id } });
}

export function insertarCategoria(datos) {
  return prisma.categorias.create({ data: datos });
}

export function actualizarCategoriaPorId(id, datos) {
  return prisma.categorias.update({ where: { id }, data: datos });
}

export function eliminarCategoriaPorId(id) {
  return prisma.categorias.delete({ where: { id } });
}