import { prisma } from "../prisma.js";

export function buscarUsuarioPorEmail(email) {
  return prisma.usuarios.findUnique({ where: { email } });
}

export function insertarUsuario(email, hash) {
  return prisma.usuarios.create({
    data: {
      email,
      password: hash,
      rol: "usuario"
    },
    select: {
      id: true,
      email: true,
      rol: true
    }
  });
}
export function buscarRolPorId(id) {
  return prisma.usuarios.findUnique({
    where: { id },
    select: { rol: true }
  });
}