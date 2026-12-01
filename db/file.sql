use tienda;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    rol VARCHAR(20) NOT NULL DEFAULT 'usuario'
);

CREATE TABLE categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion VARCHAR(255)
);

CREATE TABLE productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL,
    foto VARCHAR(255),
    categoria_id INT NOT NULL, 
    FOREIGN KEY (categoria_id) REFERENCES categorias(id)
)

UPDATE usuarios SET rol = 'admin' WHERE email = 'admin@gmail.com';
UPDATE usuarios SET rol = 'usuario' WHERE email = 'admin@gmail.com';