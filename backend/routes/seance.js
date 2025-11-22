const express = require("express");
const router = express.Router();
const seanceController = require("../controllers/seanceController");

router.post("/", seanceController.addSeance);
router.get("/", seanceController.getAll);
router.put("/:id", seanceController.updateSeance);
router.delete("/:id", seanceController.deleteSeance);

module.exports = router;