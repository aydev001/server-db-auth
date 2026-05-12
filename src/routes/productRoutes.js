const { Router } = require("express");
const auth = require("../middleware/auth");
const ctrl = require("../controllers/productController");

const router = Router();

router.get("/", ctrl.list);
router.get("/:id", ctrl.getOne);

router.post("/", auth, ctrl.create);
router.put("/:id", auth, ctrl.update);
router.delete("/:id", auth, ctrl.remove);

module.exports = router;
