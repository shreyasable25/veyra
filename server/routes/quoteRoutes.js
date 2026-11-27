
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    getMyQuotes,
    createQuote
} = require("../controllers/quotesController");

router.get("/mine", authMiddleware, getMyQuotes);
router.post("/", authMiddleware, createQuote);

module.exports = router;
