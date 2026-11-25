import express from "express";
import { db } from "../db.js";
import "dotenv/config";
import { verificarToken, soloAdmin } from "../middlewares/middlewares.js";
import { validarCamposCompletos } from "../Validaciones.js";

const app = express();
const router = express.Router();


router.get('/',verificarToken, async  (req, res) => {
  try{
    const [filas] = await db.query("SELECT * FROM productos");
    return res.status(200).json(filas);
  }catch(error){
    return res.status(500).json({ error: 'Error al obtener los productos' });
  }
});

router.get('/:id', verificarToken, async (req, res) => {
  try {
    const [filas] = await db.query((
      "SELECT * FROM productos WHERE id = ?"), [req.params.id]);

    if(filas.length === 0){
      return res.status(404).json({ error: 'No existe' });
    }
    return res.status(200).json(filas[0]);
  }catch (error){
    return res.status(500).json({ error: 'Error al obtener el producto' });
  }
});

router.post('/', verificarToken, async (req, res) => {
 try {
    const error = validarCamposCompletos(req.body);

    if (error) {
      return res.status(400).json({ error });
    }

    const [resultado] = await db.query(
    "INSERT INTO productos (nombre, precio, stock) VALUES (?, ?, ?)",
    [req.body.nombre, req.body.precio, req.body.stock]);

    return res.status(201).json({ 
      id: resultado.insertId, nombre: req.body.nombre, precio: Number(req.body.precio), stock: Number(req.body.stock) 
    });

  } catch (error) {
    return res.status(500).json({ error: 'Error al crear el producto' });
  }
});

router.put('/:id', verificarToken, async (req, res) => {
  try {
    const error = validarCamposCompletos(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const {nombre, precio, stock} = req.body;

    const[resultado] = await db.query(
    "UPDATE productos SET nombre = ?, precio = ?, stock = ? WHERE id = ?",
    [nombre, precio, stock, req.params.id]);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: 'No existe' });
    }

    const[filas] = await db.query(
    "SELECT * FROM productos WHERE id = ?", [req.params.id]);

    return res.status(200).json(filas[0]);
  } catch (error) {
    return res.status(500).json({ error: 'Error al actualizar el producto' });
  }
});

router.patch('/:id', verificarToken, async (req, res) => {
  try {
    const error = validarCamposCompletos(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const {nombre, precio, stock} = req.body;
    const [resultado] = await db.query(
      `UPDATE productos SET nombre = COALESCE(?, nombre), precio = COALESCE(?, precio), stock = COALESCE(?, stock)
      WHERE id = ?`, [nombre ?? null, precio ?? null, stock ?? null, req.params.id]);
    
    if (resultado.affectedRows === 0) {
      return res.status(404).json({error: "Producto no encontrado"});
    }

    const [filas] = await db.query("SELECT * FROM productos WHERE id = ?",[req.params.id]);

    return res.status(200).json(filas[0]);
    
  } catch (error) {
     return res.status(500).json({ error: "Error al actualizar producto"});
  }
})
  
router.delete('/:id', verificarToken,soloAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ error: "ID no válido"});
  }
  const [resultado] = await db.query("DELETE FROM productos WHERE id = ?",[id]);

  if (resultado.affectedRows === 0) {
    return res.status(404).json({error: "Producto no encontrado"});
  }

  return res.status(204).json();

  }catch (error) {
    return res.status(500).json({ error: 'Error al eliminar el producto' });
  }
});

export default router;