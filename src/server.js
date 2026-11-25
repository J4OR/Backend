import express from "express";
import "dotenv/config";
import productosRouter from "./routers/productos.routes.js";
import authRouter from "./routers/auth.routes.js";

const PORT = 3000;
const app = express();

app.set("json spaces", 2);
app.use(express.json());

app.use('/productos', productosRouter);
app.use('/auth', authRouter);

app.listen(PORT, () => {
  console.log(`servidor: http://localhost:${PORT}`);
});

