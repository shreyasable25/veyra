
const express = require("express");
const router = express.Router();

const { getCatalogItems } = require("../controllers/catalogController");

router.get("/", getCatalogItems);

module.exports = router;
