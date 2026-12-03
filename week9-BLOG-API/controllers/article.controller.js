const joi = require("joi");
const ArticleModel = require("../models/article.model.js");
const cloudinary = require("../database/cloudinary.js");
const fs = require("fs");

const postArticle = async (req, res, next) => {
  const articleSchema = joi.object({
    title: joi.string().min(5).required(),
    content: joi.string().min(20).required(),
    author: joi.string().optional().default("Guest"),
  });

  const { error, value } = articleSchema.validate(req.body);

  if (error) {
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
    }
    return res.status(400).json({ message: error.details[0].message });
  }

  try {
    const imageUrls = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await cloudinary.uploader.upload(file.path, {
          folder: "blog_posts",
        });
        imageUrls.push(result.secure_url);
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      }
    }

    const newArticle = new ArticleModel({
      ...value,
      images: imageUrls,
      userId: req.userId,
    });

    await newArticle.save();
    return res.status(201).json({
      message: "Article created",
      data: newArticle,
    });
  } catch (error) {
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
    }
    console.error(error);
    next(error);
  }
};

const getAllArticle = async (req, res, next) => {
  const { limit = 10, page = 1 } = req.query;
  const skip = (page - 1) * limit;

  try {
    const articles = await ArticleModel.find({})
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip(skip);

    return res.status(200).json({
      message: "Articles fetched",
      data: articles,
    });
  } catch (error) {
    console.error(error);
    next(error);
  }
};

const getArticleById = async (req, res, next) => {
  try {
    const article = await ArticleModel.findById(req.params.id);

    if (!article) {
      return res.status(404).json({
        message: `Article with ${req.params.id} not found`,
      });
    }

    return res.status(200).json({
      message: "Article found",
      data: article,
    });
  } catch (error) {
    console.error(error);
    next(error);
  }
};

const updateArticleById = async (req, res, next) => {
  const articleSchema = joi.object({
    title: joi.string().min(5).optional(),
    content: joi.string().min(20).optional(),
    author: joi.string().optional(),
  });

  const { error, value } = articleSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  try {
    const article = await ArticleModel.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }

    if (article.userId.toString() !== req.userId) {
      return res.status(403).json({
        message: "Forbidden: You can only edit your own articles",
      });
    }

    const updatedArticle = await ArticleModel.findByIdAndUpdate(
      req.params.id,
      { ...value },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      message: "Article updated",
      data: updatedArticle,
    });
  } catch (error) {
    next(error);
  }
};

const deleteArticleById = async (req, res, next) => {
  try {
    const article = await ArticleModel.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }

    if (article.userId.toString() !== req.userId) {
      return res.status(403).json({
        message: "Forbidden: You can only delete your own articles",
      });
    }

    await ArticleModel.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      message: "Article deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  postArticle,
  getAllArticle,
  getArticleById,
  updateArticleById,
  deleteArticleById,
};