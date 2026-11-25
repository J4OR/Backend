export function validarCamposCompletos(body) {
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