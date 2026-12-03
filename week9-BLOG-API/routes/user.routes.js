const express = require("express");
const { registerUser, loginUser } = require("../controllers/user.controller.js");
const upload = require("../middlewares/upload.js");

const router = express.Router();

router.post("/sign-up", upload.single("avatar"), registerUser);
router.post("/login", loginUser);

module.exports = router;