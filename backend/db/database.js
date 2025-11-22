const sqlite3 = require("sqlite3");

const path = require("path");

const dbPath = path.resolve(__dirname, "../database.sqlite");

const db = new sqlite3.Database(dbPath, (err) => {
    if(err) console.error("Erreur de connexion DB", err);
    else console.log("Base SQLite connecté");
});

//Création des tables
db.serialize(() => {
    db.run(
        `
        CREATE TABLE IF NOT EXISTS enseignant (
            immatricule TEXT PRIMARY KEY,
            nom TEXT,
            diplome TEXT, 
            disponibilite TEXT,
            telephone TEXT
        )
        `
    );

    db.run(
        `
        CREATE TABLE IF NOT EXISTS salle (
            idsalle INTEGER PRIMARY KEY AUTOINCREMENT,
            nomsalle TEXT,
            capacite INTEGER
        )
        `
    );
    
    db.run(
        `
        CREATE TABLE IF NOT EXISTS seance (
            idseance INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT,
            heuredebut TEXT,
            heurefin TEXT,
            matiere TEXT,
            classe TEXT,
            mention TEXT, 
            immatricule TEXT,
            idsalle INTEGER,
            FOREIGN KEY (immatricule) REFERENCES enseignant(immatricule),
            FOREIGN KEY (idsalle) REFERENCES salle(idsalle)
        )
        `
    );
});

module.exports = db;