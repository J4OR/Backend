import express from "express";
import { verificarToken, soloAdmin } from "../middlewares/middlewares.js";
import {
  obtenerCategorias,
  obtenerCategoriaPorId,
  crearCategoria,
  reemplazarCategoria,
  editarCategoria,
  borrarCategoria
} from "../controllers/categoria.controller.js";

const router = express.Router();

router.get("/", verificarToken, obtenerCategorias);
router.get("/:id", verificarToken, obtenerCategoriaPorId);
router.post("/", verificarToken, crearCategoria);
router.put("/:id", verificarToken, reemplazarCategoria);
router.patch("/:id", verificarToken, editarCategoria);
router.delete("/:id", verificarToken, soloAdmin, borrarCategoria);

export default router;