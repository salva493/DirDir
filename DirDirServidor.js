const express = require('express');
const bcrypt = require('bcryptjs');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors()); // Esto permite que Godot se conecte sin bloqueos de seguridad
app.use(bodyParser.json());

// Base de datos temporal en memoria (se limpia si el servidor se reinicia)
const usuariosDB = [];

// RUTA PARA REGISTRARSE
app.post('/registrar', async (req, res) => {
    const { usuario, contrasenia } = req.body;
    if (!usuario || !contrasenia) {
        return res.status(400).json({ "status": "error", "message": "Faltan datos." });
    }
    
    const existe = usuariosDB.find(u => u.usuario === usuario);
    if (existe) {
        return res.status(400).json({ "status": "error", "message": "El usuario ya existe." });
    }

    // Encriptamos la contraseña por seguridad
    const salt = await bcrypt.genSalt(10);
    const contraseniaEncriptada = await bcrypt.hash(contrasenia, salt);

    // Guardamos el usuario con datos iniciales para tu Slime
    usuariosDB.push({ 
        usuario, 
        contrasenia: contraseniaEncriptada, 
        color: "verde", 
        monedas: 100 
    });
    
    return res.status(201).json({ "status": "ok", "message": "¡Slime creado con éxito!" });
});

// RUTA PARA INICIAR SESIÓN
app.post('/login', async (req, res) => {
    const { usuario, contrasenia } = req.body;
    const user = usuariosDB.find(u => u.usuario === usuario);
    if (!user) {
        return res.status(404).json({ "status": "error", "message": "El usuario no existe." });
    }

    const valida = await bcrypt.compare(contrasenia, user.contrasenia);
    if (!valida) {
        return res.status(401).json({ "status": "error", "message": "Contraseña incorrecta." });
    }

    // Si todo está bien, le mandamos a Godot los datos de tu personaje
    return res.status(200).json({ 
        "status": "ok", 
        "message": "¡Bienvenido!", 
        "datos": { "usuario": user.usuario, "color": user.color, "monedas": user.monedas } 
    });
});

// Escuchar en el puerto que nos dé Render
app.listen(process.env.PORT || 3000, () => {
    console.log("Servidor de Slimes listo y corriendo.");
});