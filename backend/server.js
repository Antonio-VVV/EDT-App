const express = require("express");
const cors = require("cors");
const app = express();
const port = 4000;

require("./db/database"); //initialisation de DB

//Middlewares
app.use(cors());
app.use(express.json());

//Imports routes
const enseignantRouter = require("./routes/enseignant");
const salleRouter = require("./routes/salle");
const seanceRouter = require("./routes/seance");

//Routes
app.use("/enseignants", enseignantRouter);
app.use("/salles", salleRouter);
app.use("/seances", seanceRouter);

//Start server backend
app.listen(port,()=>{
    console.log(`Server lancé sur: http://localhost:${port}`);
});