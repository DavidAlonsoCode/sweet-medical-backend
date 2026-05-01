import app from "./app.js";

const PORT = 3000;
const HOST = "localhost";

// Se abre el puerto 3000 local para recibir requests
app.listen(PORT, HOST, () => {
  //medicos
  console.log(`🚀 Servidor corriendo en http://${HOST}:${PORT}`);
  console.log(`\n📋 Endpoints disponibles:`);
  console.log(`   GET    http://${HOST}:${PORT}/healthcheck`); // Health Check
  console.log(`\n--- Endpoints de Médicos ---`);
  console.log(`   GET    http://${HOST}:${PORT}/medicos`);
  console.log(`   GET    http://${HOST}:${PORT}/medicos/:matricula`);
  //console.log(`   GET    http://${HOST}:${PORT}/medicos/:matriculaMedico/turnos`);
  console.log(`   POST   http://${HOST}:${PORT}/medicos`);
  console.log(`   PUT    http://${HOST}:${PORT}/medicos/:matricula`);
  console.log(`   DELETE http://${HOST}:${PORT}/medicos/:matricula`);
  console.log(`\n--- Endpoints de Turnos ---`);
  console.log(`   GET    http://${HOST}:${PORT}/turnos`);
  console.log(`   GET    http://${HOST}:${PORT}/turnos/:id`);
  console.log(`   POST   http://${HOST}:${PORT}/turnos`);
  console.log(`   DELETE http://${HOST}:${PORT}/turnos/:id`);
  console.log(`\n--- Endpoints de Notificaciones ---`);
  console.log(`   POST   http://${HOST}:${PORT}/notificaciones`);
  console.log(`   GET    http://${HOST}:${PORT}/notificaciones/sin-leer/:usuario`);
  console.log(`   GET    http://${HOST}:${PORT}/notificaciones/leidas/:usuario`);
  console.log(`   PATCH  http://${HOST}:${PORT}/notificaciones/:id/leida`);
});
