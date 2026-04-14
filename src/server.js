import app from './app.js';

const PORT = 3000;
const HOST = 'localhost';

app.listen(PORT, HOST, () => {
    console.log(`🚀 Servidor corriendo en http://${HOST}:${PORT}`);
    console.log(`\n📋 Endpoints disponibles:`);
    console.log(`   GET    http://${HOST}:${PORT}/healthcheck`);
    console.log(`   GET    http://${HOST}:${PORT}/medicos`);
    console.log(`   GET    http://${HOST}:${PORT}/medicos/:matricula`);
    console.log(`   POST   http://${HOST}:${PORT}/medicos`);
    console.log(`   PUT    http://${HOST}:${PORT}/medicos/:matricula`);
    console.log(`   DELETE http://${HOST}:${PORT}/medicos/:matricula`);
});