import jwt from "jsonwebtoken";
import { buscarRolPorId } from "../models/auth.model.js";

export async function verificarToken(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? "").split(" ");

  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ error: "Falta el token" });
  }

  let id;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    id = payload?.id;
  } catch {
    return res.status(401).json({ error: "Token inválido o vencido" });
  }

  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
    return res.status(401).json({ error: "Usuario no autenticado" });
  }

  try {
    const usuario = await buscarRolPorId(id);

    if (!usuario) {
      return res.status(401).json({ error: "Usuario no encontrado" });
    }

    req.usuario = { id, rol: usuario.rol };
  } catch {
    return res.status(500).json({ error: "No se pudo verificar el usuario" });
  }

  return next();
}

export function soloAdmin(req, res, next) {
    if (req.usuario?.rol !== "admin") {

        // if(isAdmin)
        return res.status(403).json({
            error: "No tienes permisos de administrador"
        });
    }
    next();
}