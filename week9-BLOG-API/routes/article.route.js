const express = require("express");
const requireAuth = require("../middlewares/requireAuth.js");
const upload = require("../middlewares/upload.js");

const {postArticle, getAllArticle,getArticleById, updateArticleById, deleteArticleById } = require("../controllers/article.controller.js");
const router = express.Router();

router.use(requireAuth);

router.post("/articles", upload.array("images", 5), postArticle);
router.get("/articles", getAllArticle )
router.get("/articles/:id", getArticleById)
router.put("/articles/:id", updateArticleById)
router.delete("/articles/:id", deleteArticleById)
module.exports = router