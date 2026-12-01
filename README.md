# API de la tienda

API REST de productos, categorías y usuarios. Usa Node.js, Express, MySQL y Prisma 7. Las contraseñas se guardan con bcrypt y el inicio de sesión entrega un JWT que vence en una hora.

## Requisitos

- Node.js 26 (versión usada en desarrollo) y npm.
- MySQL en ejecución. La configuración local de la API usa el usuario `root` en `localhost:3306`.
- Postman para probar las peticiones.

## Instalación

1. Desde la carpeta del repositorio, instala las dependencias:

   ```powershell
   npm ci
   ```

2. Crea la base de datos desde MySQL Workbench o la consola de MySQL:

   ```sql
   CREATE DATABASE IF NOT EXISTS tienda CHARACTER SET utf8mb4;
   ```

   Ejecuta el bloque de creación de tablas de [db/file.sql](db/file.sql), desde `USE tienda` hasta el cierre de `CREATE TABLE productos`. Agrega un punto y coma después del paréntesis final si ejecutas ese bloque como script. Las sentencias `UPDATE` del final son ejemplos para pruebas de roles.

3. Crea un archivo `.env` a partir de `.env.example` y configura estos valores:

   ```dotenv
   PORT=3000
   JWT_SECRET="reemplaza_por_un_secreto_largo_y_aleatorio"
   db_password="tu_clave_de_mysql"
   DATABASE_URL="mysql://root:tu_clave_de_mysql@localhost:3306/tienda"
   ```

   Usa la misma contraseña de MySQL en ambos campos. En `DATABASE_URL`, codifica los caracteres especiales de la contraseña, por ejemplo `@` como `%40`. La API escucha en el puerto 3000.

4. Genera el cliente de Prisma y arranca la API:

   ```powershell
   npx prisma generate
   npm start
   ```

   Usa `npm run dev` para reiniciar el servidor automáticamente al editar los archivos. La API queda en `http://localhost:3000`.

## Endpoints

| Método | URL | Acceso | Éxito |
| --- | --- | --- | --- |
| POST | `/auth/registro` | Público | 201 |
| POST | `/auth/login` | Público | 200 |
| GET | `/productos` y `/categorias` | JWT | 200 |
| GET | `/productos/:id` y `/categorias/:id` | JWT | 200 |
| POST | `/productos` y `/categorias` | JWT | 201 |
| PUT | `/productos/:id` y `/categorias/:id` | JWT | 200 |
| PATCH | `/productos/:id` y `/categorias/:id` | JWT | 200 |
| DELETE | `/productos/:id` y `/categorias/:id` | JWT y rol admin | 204 |

Las rutas protegidas esperan el encabezado `Authorization: Bearer <token>`. En cada petición protegida, el middleware verifica el JWT y consulta el rol actual del usuario en MySQL. Si el token es inválido, devuelve `401`. Si el usuario carece del rol de administrador en una ruta de borrado, devuelve `403`.

## Pruebas en Postman

1. Importa la [colección de productos](postman/api-productos.postman_collection.json).
2. Envía `POST /auth/registro` con un JSON como `{"email":"prueba@example.com","password":"ClaveDePrueba123"}`. Envía los mismos datos a `POST /auth/login` y copia el valor de `token`.
3. Selecciona **Authorization → Bearer Token** en las peticiones protegidas. Crea una categoría con `POST /categorias` y `{"nombre":"Galletas"}`.
4. Crea un producto con `POST /productos` y un cuerpo como `{"nombre":"Pistacho","precio":4000,"stock":10,"categoria_id":1}`. Cambia `1` por el ID de la categoría creada. Usa el ID del producto devuelto para consultar, editar o borrar.
5. Prueba una edición parcial con `PATCH /productos/:id` y `{"stock":20}`. Para probar el borrado, asigna el rol `admin` en MySQL a una cuenta de prueba.

Los errores de validación devuelven `400` con un objeto `errores`. Por ejemplo, `{"errores":{"nombre":"Escribe un nombre"}}`. La página puede usar las claves del objeto para mostrar cada mensaje debajo de su campo.

## Estructura

- `src/routers/` registra los endpoints y sus middlewares.
- `src/controllers/` valida las peticiones y arma las respuestas HTTP.
- `src/models/` consulta la base con Prisma.
- `prisma/schema.prisma` contiene los modelos de las tablas.
- `db/file.sql` contiene el SQL para crear las tablas.

El servidor permite peticiones del front-end desde `http://localhost:5500` y `http://127.0.0.1:5500` mediante CORS. Guarda las credenciales en `.env`. Git ignora ese archivo, `node_modules/` y el cliente generado.
