
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
    adminListQuotes,
    adminUpdateQuote,
    adminDeleteQuote,
    adminListResetRequests,
    adminResolveResetRequest,
    adminListUsers,
    adminUserProjects,
    adminUpdateUser,
    adminResetUserPassword,
    adminDeleteUser
} = require("../controllers/adminController");

const {
    addCatalogItem,
    updateCatalogItem,
    deleteCatalogItem
} = require("../controllers/catalogController");

const {
    adminListMessages,
    adminUpdateMessage,
    adminDeleteMessage
} = require("../controllers/contactController");

// All admin routes require login and admin permission
router.use(authMiddleware);
router.use(adminMiddleware);

// Quotation management
router.get("/quotes", adminListQuotes);
router.patch("/quotes/:ref", adminUpdateQuote);
router.delete("/quotes/:ref", adminDeleteQuote);

// User management
router.get("/users", adminListUsers);

router.get("/users/:id/projects", adminUserProjects);

// User management
router.get("/users", adminListUsers);
router.get("/users/:id/projects", adminUserProjects);
router.patch("/users/:id", adminUpdateUser);
router.post("/users/:id/reset-password", adminResetUserPassword);
router.delete("/users/:id", adminDeleteUser);

// Catalogue management
router.post("/catalog/:type", addCatalogItem);
router.put("/catalog/:type/:id", updateCatalogItem);
router.delete("/catalog/:type/:id", deleteCatalogItem);

// Contact message management
router.get("/messages", adminListMessages);
router.patch("/messages/:id", adminUpdateMessage);
router.delete("/messages/:id", adminDeleteMessage);

// Password reset request management
router.get("/password-resets", adminListResetRequests);
router.delete("/password-resets/:email", adminResolveResetRequest);

module.exports = router;
