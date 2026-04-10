const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const port = 3000;

const appName = process.env.APP_NAME;

// In-memory log of health check hits
const healthLogs = [];


// Health check endpoint — logs every hit
app.get('/health', (req, res) => {
    const entry = {
        time: new Date().toISOString(),
        method: req.method,
        path: req.path,
        status: 200,
        from: req.headers['x-forwarded-for'] || req.socket.remoteAddress
    };
    healthLogs.push(entry);
    if (healthLogs.length > 20) healthLogs.shift(); // keep last 20 only
    res.status(200).json({ status: 'ok', app: appName });
});

// API endpoint — returns instance info + logs for the frontend
app.get('/api/info', (req, res) => {
    res.json({
        app: appName,
        port: port,
        uptime: Math.floor(process.uptime()),
        logs: healthLogs
    });
});

// Serve index.html with APP_NAME injected
app.get('/', (req, res) => {
    let html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
    html = html.replace(/__APP_NAME__/g, appName);
    res.send(html);
    console.log(`Request served by ${appName}`);
});

app.listen(port, () => {
    console.log(`${appName} is listening on port ${port}`);
});