
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    getAllSavedData,
    saveData,
    clearSavedData
} = require("../controllers/savedDataController");

router.get("/", authMiddleware, getAllSavedData);
router.put("/:key", authMiddleware, saveData);
router.delete("/", authMiddleware, clearSavedData);

module.exports = router;
