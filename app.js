const express = require('express');
const axios = require('axios');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.static('public'));
app.use(express.json());
app.use(cookieParser());

const requireAuth = (req, res, next) => {
    if (!req.cookies.loggedIn) return res.redirect('/login');
    next();
};

app.get('/', requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.post('/api/login', async (req, res) => {
    try {
        const response = await axios.post('http://localhost:5000/login', req.body);
        if (response.data.success) {
            res.cookie('loggedIn', 'true', { maxAge: 24 * 60 * 60 * 1000 });
            res.json({ success: true });
        } else {
            res.json({ success: false, message: response.data.message });
        }
    } catch (error) {
        res.json({ success: false, message: 'Error del servidor' });
    }
});

app.get('/api/clientes', async (req, res) => {
    try {
        const response = await axios.get('http://localhost:5000/clientes');
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener clientes' });
    }
});

app.post('/api/clientes', async (req, res) => {
    try {
        const response = await axios.post('http://localhost:5000/clientes', req.body);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Error al crear cliente' });
    }
});

app.put('/api/clientes/:id', async (req, res) => {
    try {
        const response = await axios.put(`http://localhost:5000/clientes/${req.params.id}`, req.body);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar cliente' });
    }
});

app.delete('/api/clientes/:id', async (req, res) => {
    try {
        const response = await axios.delete(`http://localhost:5000/clientes/${req.params.id}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar cliente' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor Node.js en http://localhost:${PORT}`);
});
