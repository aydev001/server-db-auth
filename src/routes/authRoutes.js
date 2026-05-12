const { Router } = require("express");
const auth = require("../middleware/auth");
const ctrl = require("../controllers/authController");

const router = Router();

router.post("/register", ctrl.register);
router.post("/login", ctrl.login);
router.get("/me", auth, ctrl.me);

module.exports = router;
