import express from "express";
import "dotenv/config";
import { verificarToken, soloAdmin } from "../middlewares/middlewares.js";
import { 
  obtenerProductos, 
  obtenerProductoPorId, 
  crearProducto, 
  reemplazarProducto, 
  editarProducto,
  borrarProducto  
} from "../controllers/productos.controller.js";

import { recibirFotoProducto } from "../middlewares/foto-producto.js";

const router = express.Router();

router.get("/", verificarToken, obtenerProductos);
router.get("/:id", verificarToken, obtenerProductoPorId);
router.post("/", verificarToken, recibirFotoProducto, crearProducto);
router.put("/:id", verificarToken, recibirFotoProducto, reemplazarProducto);
router.patch("/:id", verificarToken, recibirFotoProducto, editarProducto);
router.delete("/:id", verificarToken, soloAdmin, borrarProducto);


export default router;
