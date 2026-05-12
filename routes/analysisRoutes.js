const router = require("express").Router();
const ctrl = require("../controllers/analysisController");
const auth = require("../middleware/authMiddleware");
const multer = require("multer");

const upload = multer({ dest: "uploads/" });

router.post("/", auth, upload.single("image"), ctrl.analyzeImage);

module.exports = router;