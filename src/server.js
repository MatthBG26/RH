const express = require('express');
const cors = require('cors');
require('dotenv').config();

const employeRoutes = require('./routes/employeRoutes');
const congeRoutes = require('./routes/congeRoutes');
const paieRoutes = require('./routes/paieRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/employes', employeRoutes);
app.use('/api/conges', congeRoutes);
app.use('/api/paie', paieRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API SIRH operationnelle' });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route non trouvee' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Serveur SIRH demarre sur le port ${PORT}`);
});
