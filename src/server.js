import cors from "cors";
import express from "express";
import "dotenv/config";
import productosRouter from "./routers/productos.routes.js";
import authRouter from "./routers/auth.routes.js";
import categoriasRouter from "./routers/categorias.routes.js";

import { carpetaImagenes } from "./middlewares/foto-producto.js";

const PORT = 3000;
const app = express();

app.set("json spaces", 2);
app.use(express.json());

app.use(cors({origin: ["http://localhost:5500", "http://127.0.0.1:5500"]}));

app.use("/image", express.static(carpetaImagenes, {
  setHeaders: res => res.setHeader("X-Content-Type-Options", "nosniff")
}));
app.use('/productos', productosRouter);
app.use('/auth', authRouter);
app.use('/categorias', categoriasRouter);

app.listen(PORT, () => {
  console.log(`servidor: http://localhost:${PORT}`);
});
