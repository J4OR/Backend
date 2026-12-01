import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { validarAuth } from "../validaciones.js";
import {
  buscarUsuarioPorEmail,
  insertarUsuario
} from "../models/auth.model.js";

export async function registrarUsuario(req, res) {
  const { email, password, errores } = validarAuth(req.body);

  if (Object.keys(errores).length > 0) {
    return res.status(400).json({ errores });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    const usuario = await insertarUsuario(email, hash);

    return res.status(201).json({
      id: usuario.id,
      email: usuario.email,
      rol: usuario.rol
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        errores: { email: "El correo ya existe" }
      });
    }

    return res.status(500).json({ error: "Error al registrar usuario" });
  }
}

export async function iniciarSesion(req, res) {
  const { email, password, errores } = validarAuth(req.body);

  if (Object.keys(errores).length > 0) {
    return res.status(400).json({ errores });
  }

  try {
    const usuario = await buscarUsuarioPorEmail(email);

    if (!usuario || !(await bcrypt.compare(password, usuario.password))) {
      return res.status(401).json({
        error: "Correo o contraseña incorrectos"
      });
    }

    const token = jwt.sign(
      { id: usuario.id, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return res.status(200).json({ token });
  } catch {
    return res.status(500).json({ error: "Error al iniciar sesión" });
  }
}