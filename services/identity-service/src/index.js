require('dotenv').config();
const express = require('express');
const initDatabase = require('./initDb');
const authRoutes = require('./routes/authRoutes');
const useRoutes = require('./routes/userRoutes')
const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});
app.use('/auth',authRoutes);
app.use('/users',useRoutes);
const PORT = process.env.PORT || 5001;
 
app.listen(PORT, () => {
  console.log(`Identity Service running on port ${PORT}`);
});

initDatabase().catch(err => {
  console.warn('Warning: Cannot connect to database:', err.message);
  console.warn('Server is running but DB features will not work');
});
