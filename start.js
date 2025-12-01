const { spawn } = require('child_process');
const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 5000;

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/health', (req, res) => {
    res.json({ status: 'running', uptime: process.uptime() });
});

app.listen(port, '0.0.0.0', () => {
    console.log(`Web server running on port ${port}`);
    
    process.env.INTERNAL_PORT = '3000';
    
    const bot = spawn('node', ['main.js'], {
        cwd: __dirname,
        stdio: 'inherit',
        shell: true,
        env: { ...process.env, INTERNAL_PORT: '3000' }
    });

    bot.on('exit', (code) => {
        console.log(`Bot process exited with code ${code}`);
        if (code !== 0) {
            console.log('Restarting bot in 5 seconds...');
            setTimeout(() => {
                spawn('node', ['main.js'], {
                    cwd: __dirname,
                    stdio: 'inherit',
                    shell: true,
                    env: { ...process.env, INTERNAL_PORT: '3000' }
                });
            }, 5000);
        }
    });

    bot.on('error', (err) => {
        console.error('Bot error:', err);
    });
});

process.on('SIGTERM', () => {
    console.log('Received SIGTERM, shutting down...');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('Received SIGINT, shutting down...');
    process.exit(0);
});
