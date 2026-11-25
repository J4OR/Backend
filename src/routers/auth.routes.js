import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { db } from "../db.js";

const router = express.Router();

router.post('/registro', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: "Faltan datos"
            });
        }

        const [filas] = await db.query(
            "SELECT * FROM usuarios WHERE email = ?",
            [email]
        );

        if (filas.length > 0) {
            return res.status(409).json({
                error: "El correo ya existe"
            });
        }

        const hash = await bcrypt.hash(password, 10);

        const [resultado] = await db.query(
            "INSERT INTO usuarios (email, password, rol) VALUES (?, ?, ?)",
            [email, hash, "usuario"]
        );

        return res.status(201).json({
            id: resultado.insertId,
            email,
            rol: "usuario"
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                error: "El correo ya existe"
            });
        }

        return res.status(500).json({
            error: "Error al registrar usuario"
        });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: "Faltan datos"
            });
        }

        const [filas] = await db.query(
            "SELECT * FROM usuarios WHERE email = ?",
            [email]
        );

        if (filas.length === 0) {
            return res.status(401).json({
                error: "Email o clave incorrectos"
            });
        }

        const usuario = filas[0];

        const ok = await bcrypt.compare(
            password, usuario.password
        );

        if (!ok) {
            return res.status(401).json({
                error: "Email o clave incorrectos"
            });
        }

        const token = jwt.sign(
            { id: usuario.id, rol: usuario.rol },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.status(200).json({ token });

    } catch (error) {
        return res.status(500).json({
            error: "Error al iniciar sesión"
        });
    }
});

export default router;