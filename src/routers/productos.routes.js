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

const router = express.Router();

router.get("/", verificarToken, obtenerProductos);
router.get("/:id", verificarToken, obtenerProductoPorId);
router.post("/", verificarToken, crearProducto);
router.put("/:id", verificarToken, reemplazarProducto);
router.patch("/:id", verificarToken, editarProducto);
router.delete("/:id", verificarToken, soloAdmin, borrarProducto);


export default router;
