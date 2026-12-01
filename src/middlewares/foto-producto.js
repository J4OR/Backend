import express from "express";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const carpetaImagenes = fileURLToPath(new URL("../../image/", import.meta.url));

const limite = 5 * 1024 * 1024;
const leerMultipart = express.raw({ type: "multipart/form-data", limit: limite + 65536 });

function extensionDeImagen(bytes) {
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "png";
  if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "jpg";
  if (bytes.length >= 16 && bytes.toString("ascii", 0, 4) === "RIFF" &&
      bytes.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

function errorFoto(res, mensaje, estado = 400) {
  return res.status(estado).json({ errores: { foto: mensaje } });
}

async function procesarFoto(req, res, next) {
  let formulario;
  try {
    formulario = await new Response(req.body, {
      headers: { "Content-Type": req.headers["content-type"] }
    }).formData();
  } catch {
    return errorFoto(res, "No se pudo leer el archivo seleccionado.");
  }

  req.body = Object.create(null);
  for (const [campo, valor] of formulario) {
    if (typeof valor === "string" && campo !== "archivo") req.body[campo] = valor;
  }

  const archivo = formulario.get("archivo");
  if (!archivo || typeof archivo === "string" || !archivo.size || archivo.size > limite) {
    return errorFoto(res, "Selecciona una imagen de hasta 5 MB.");
  }

  const bytes = Buffer.from(await archivo.arrayBuffer());
  const extension = extensionDeImagen(bytes);
  if (!extension) return errorFoto(res, "Selecciona una imagen JPG, PNG o WebP.");

  const nombre = `${randomUUID()}.${extension}`;
  const ruta = join(carpetaImagenes, nombre);
  try {
    await mkdir(carpetaImagenes, { recursive: true });
    await writeFile(ruta, bytes, { flag: "wx" });
  } catch {
    return errorFoto(res, "No se pudo guardar la imagen.", 500);
  }

  req.body.foto = nombre;
  res.once("finish", () => {
    if (res.statusCode >= 400) {
      unlink(ruta).catch(error => console.error("No se pudo retirar la imagen de la solicitud fallida:", error.code));
    }
  });
  return next();
}

export function recibirFotoProducto(req, res, next) {
  if (!req.is("multipart/form-data")) return next();

  return leerMultipart(req, res, error => {
    if (error?.type === "entity.too.large") return errorFoto(res, "La imagen supera los 5 MB.", 413);
    if (error) return errorFoto(res, "No se pudo leer la solicitud de imagen.");
    procesarFoto(req, res, next).catch(next);
  });
}
