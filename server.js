import express from "express";
const app = express();
const PORT = process.env.PORT || 3000;
app.set("json spaces", 2);

app.use(express.json());
import { db } from "./db.js";

function validarCamposCompletos(body) {
  if (!body || typeof body !== 'object') {
    return 'Faltan datos';
  }

  const { nombre, precio, stock } = body;

  if (nombre === undefined || precio === undefined || stock === undefined) {
    return 'Faltan datos';
  }

  if (typeof nombre !== 'string' || nombre.trim() === '') {
    return 'Faltan datos';
  }

  const precioNum = Number(precio);
  const stockNum = Number(stock);

  if (Number.isNaN(precioNum) || Number.isNaN(stockNum) || precioNum < 0 || stockNum < 0) {
    return 'Precio y stock deben ser mayores o iguales a 0';
  }

  return null;
}

app.get('/productos', (req, res) => {
  res.status(200).json(productos);
});

app.get('/productos/:id', async (req, res) => {
  try {
    const [filas] = await db.query((
      "SELECT * FROM productos WHERE id = ?"), [req.params.id]);

    if(filas.length === 0){
      return res.status(404).json({ error: 'No existe' });
    }
    return res.status(200).json(filas[0]);
  }catch (error){
    res.status(500).json({ error: 'Error al obtener el producto' });
  }
});

app.post('/productos', async (req, res) => {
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

app.put('/productos/:id', async (req, res) => {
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

app.patch('/productos/:id', async (req, res) => {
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
  
app.delete('/productos/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ error: "ID no válido"});
  }
  const [resultado] = await db.query("DELETE FROM productos WHERE id = ?",[id]);

  if (resultado.affectedRows === 0) {
    return res.status(404).json({error: "Producto no encontrado"});
  }

  return res.status(200).json({mensaje: "Producto eliminado correctamente", id: id});

  }catch (error) {
    return res.status(500).json({ error: 'Error al eliminar el producto' });
  }
});

app.listen(PORT, () => {
  console.log(`servidor: http://localhost:${PORT}`);
});
