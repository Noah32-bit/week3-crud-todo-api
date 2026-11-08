const express = require("express");

const router = express.Router();

router.post("/sign-up", registerUser);
router.post("/login", loginUser);

module.exports = router;