const db = require("../db/database");

//create
exports.addEnseignant = (req, res) => {
    const {immatricule, nom, diplome, disponibilite, telephone} = req.body;

    db.run(
        `INSERT INTO enseignant VALUES (?, ?, ?, ?, ?)`, 
        [immatricule, nom, diplome, disponibilite, telephone],
        (err) => {
            if(err) return res.status(400).json({error: err.message});
            res.json({messsage: "Enseignant ajouté !"});
        }
    );
};

//READ
exports.getAll = (req, res) => {
    db.all(`SELECT * FROM enseignant`, [], (err, rows) => {
    if (err) return res.status(400).json({error: err.message});
        res.json(rows);
    });
};

//UPDATE
exports.updateEnseignant = (req, res) => {
    const {nom, diplome, disponibilite, telephone} = req.body;
    const immatricule = req.params.id;

    db.run(
        `UPDATE enseignant SET nom=?, diplome=?, disponibilite=?, telephone=? WHERE immatricule=?`, 
        [nom, diplome, disponibilite, telephone, immatricule],
        function (err) {
            if(err) return res.status(400).json({error: err.messsage});
            res.json({message: "Enseignant modifié"});
        }
    );
};

//DELETE
exports.deleteEnseignant = (req, res) => {
    const id = req.params.id;

    db.run(
        `DELETE FROM enseignant WHERE immatricule=?`, [id],
        (err) => {
            if(err) return res.status(400).json({error: err.message});
            res.json({message: "Enseignant supprimé"})
        }
    );
};