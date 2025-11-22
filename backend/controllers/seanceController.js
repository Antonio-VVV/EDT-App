const db = require("../db/database");

//create
exports.addSeance = (req, res) => {
    const {date, heuredebut, heurefin, matiere, classe, mention, immatricule, idsalle} = req.body;

    if (!date || !heuredebut || !heurefin || !matiere || !classe || !mention || !immatricule || !idsalle) {
        return res.status(400).json({ error: "Tous les champs sont obligatoires" });
    }

    db.run(
        `INSERT INTO seance (date, heuredebut, heurefin, matiere, classe, mention, immatricule, idsalle) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, 
        [date, heuredebut, heurefin, matiere, classe, mention, immatricule, idsalle],
        function (err) {
            if(err) return res.status(400).json({error: err.message});
            res.json({id: this.lastID, message: "Seance ajouté!"});
        }
    );
};

//READ
exports.getAll = (req, res) => {
    db.all(`SELECT * FROM seance`, [], (err, rows) => {
    if (err) return res.status(400).json({error: err.message});
        res.json(rows);
    });
};

// UPDATE
exports.updateSeance = (req, res) => {
    const { date, heuredebut, heurefin, matiere, classe, mention, immatricule, idsalle} = req.body;
    const idseance = req.params.id;

    const sql = `UPDATE seance SET date=?, heuredebut=?, heurefin=?, matiere=?, classe=?, mention=?, immatricule=?, idsalle=? WHERE idseance=?`;

    db.run(sql, [date, heuredebut, heurefin, matiere, classe, mention, immatricule, idsalle, idseance], function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "Séance modifiée" });
    });
};

// DELETE
exports.deleteSeance = (req, res) => {
    const id = req.params.id;
    db.run(`DELETE FROM seance WHERE idseance=?`, [id], (err) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "Séance supprimée" });
    });
};