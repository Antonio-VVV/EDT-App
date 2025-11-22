const db = require("../db/database");

//create
exports.addSalle = (req, res) => {
    const {nomsalle, capacite} = req.body;

    db.run(
        `INSERT INTO salle (nomsalle, capacite) VALUES (?, ?)`, 
        [nomsalle, capacite],
        function (err) {
            if(err) return res.status(400).json({error: err.message});
            res.json({ id: this.lastID, messsage: "Salle ajouté !"});
        }
    );
};

//READ
exports.getAll = (req, res) => {
    db.all(`SELECT * FROM salle`, [], (err, rows) => {
    if (err) return res.status(400).json({error: err.message});
        res.json(rows);
    });
};

//UPDATE
exports.updateSalle = (req, res) => {
    const {nomsalle, capacite} = req.body;
    const idsalle = req.params.id;

    db.run(
        `UPDATE salle SET nomsalle=?, capacite=? WHERE idsalle=?`, 
        [nomsalle, capacite, idsalle],
        function (err) {
            if(err) return res.status(400).json({error: err.messsage});
            res.json({message: "Salle modifié"});
        }
    );
};

//DELETE
exports.deleteSalle = (req, res) => {
    const id = req.params.id;

    db.run(
        `DELETE FROM salle WHERE idsalle=?`, [id],
        (err) => {
            if(err) return res.status(400).json({error: err.message});
            res.json({message: "Salle supprimé"})
        }
    );
};
