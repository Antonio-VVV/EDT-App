const express = require("express");
const router = express.Router();
const enseignantController = require("../controllers/enseignantController");

router.post("/", enseignantController.addEnseignant);
router.get("/", enseignantController.getAll);
router.put("/:id", enseignantController.updateEnseignant);
router.delete("/:id", enseignantController.deleteEnseignant);

module.exports = router;