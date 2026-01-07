const http = require('http');

const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('DEBUG MODE: Server is Running! The problem is in the Dependencies or Database.');
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Debug Server running on port ${PORT}`);
});
