const express = require('express')
require('dotenv').config()
const app = express()
const port = process.env.PORT || 3000
const db = require('./config/db')
const authRoutes = require('./routes/authRoutes')
const songRoutes = require('./routes/songRoutes')
const favouriteRoutes = require('./routes/favouriteRoutes')
const playlistRoutes = require('./routes/playlistRoutes')
const adminRoutes = require('./routes/adminRoutes')
const cors = require('cors')
const path = require('path');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

app.use(express.static(path.join(__dirname, 'public')));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get("/", (req, res) => { 
    res.sendFile(path.join(__dirname, "public", "index.html"));
});
app.get("/favicon.ico", (req, res) => res.sendFile(path.join(__dirname, "public", "favicon.ico")));
app.use('/', authRoutes)
app.use('/', songRoutes)
app.use('/',favouriteRoutes)
app.use('/',playlistRoutes)
app.use('/',adminRoutes)

app.listen(port, () => {
  console.log(`Server running on port http://localhost:${port}`);
})