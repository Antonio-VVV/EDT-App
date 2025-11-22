const express = require("express");
const router = express.Router();
const salleController = require("../controllers/salleController");

router.post("/", salleController.addSalle);
router.get("/", salleController.getAll);
router.put("/:id", salleController.updateSalle);
router.delete("/:id", salleController.deleteSalle);

module.exports = router;