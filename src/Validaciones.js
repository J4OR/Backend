export function validarProducto(body, { parcial = false } = {}) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return { formulario: 'Envía los datos del producto como un objeto JSON' };
    }

    const errores = {};
    const reglas = {
        nombre: [valor => typeof valor === 'string' && valor.trim() !== '', 'Escribe un nombre'],
        descripcion: [valor => (!parcial && valor === null) || typeof valor === 'string', 'Descripción no válida'],
        precio: [valor => esNumero(valor) && Number(valor) >= 0, 'El precio debe ser un número mayor o igual a cero'],
        stock: [valor => esNumero(valor) && Number.isInteger(Number(valor)) && Number(valor) >= 0, 'El stock debe ser un entero mayor o igual a cero'],
        foto: [valor => valor === null || typeof valor === 'string', 'Foto no válida'],
        categoria_id: [valor => esNumero(valor) && Number.isSafeInteger(Number(valor)) && Number(valor) > 0, 'Selecciona una categoría válida']
    };
    const requeridos = ['nombre', 'precio', 'stock', 'categoria_id'];

    for (const [campo, [esValido, mensaje]] of Object.entries(reglas)) {
        if (Object.hasOwn(body, campo) ? !esValido(body[campo]) : !parcial && requeridos.includes(campo)) {
            errores[campo] = mensaje;
        }
    }

    if (parcial && (Object.keys(body).length === 0 || Object.keys(body).some(campo => !Object.hasOwn(reglas, campo)))) {
        errores.formulario = 'Envía al menos un campo válido del producto y evita campos desconocidos';
    }

    return errores;
}

function esNumero(valor) {
    return (typeof valor === 'number' || (typeof valor === 'string' && valor.trim() !== '')) &&
        Number.isFinite(Number(valor));
}

export function validarCategoria(body) {
    if (!body || typeof body !== 'object') {
        return 'Faltan datos';
    }

    const { nombre, descripcion } = body;

    if (typeof nombre !== 'string' || nombre.trim() === '') {
        return 'Nombre no válido';
    }

    if (descripcion != null && typeof descripcion !== 'string') {
        return 'Descripción no válida';
    }

    return null;
}

export function validarAuth(body) {
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = body?.password;
  const errores = {};

  if (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errores.email = "Escribe un correo válido de hasta 100 caracteres";
  }

  if (typeof password !== "string" || password.trim() === "") {
    errores.password = "Escribe la contraseña";
  } else if (Buffer.byteLength(password, "utf8") > 72) {
    errores.password = "La contraseña debe ocupar como máximo 72 bytes";
  }

  return { email, password, errores };
}
