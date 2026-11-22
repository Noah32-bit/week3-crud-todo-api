const joi = require("joi");

const ArticleModel = require("../models/article.model.js");

const postArticle = async (req, res, next) => {
    
    const articleSchema = joi.object({
        title: joi.string().min(5).required(),
        content: joi.string().min(20).required(),
        author: joi.string().optional().default("Guest")
    });

    const {error, value} = articleSchema.validate(req.body);

    if (!error) {
        return res.status(400).json("Please provide article title and content");
    }

    try{
         const newArticle = new ArticleModel({
            ...value,
            userId: req.userId
         });
         
         await newArticle.save();
         return res.status(200).json({
            message: "Article created",
            data: newArticle
         })
         

    } catch (error){
        console.error(error);
        next(error);
    }
    };

    const getAllArticle = async(req, res, next) =>{
        const {limit = 10, page = 1} = req.query

        const skip = (page -1) * limit;
        
        try{

        const articles = await ArticleModel.find({}).sort({createdAt: -1}).limit.skip(skip);
        return res.status(200).json({
            message: "Articles fetched",
            data: articles
        })

        } catch (error){
            console.error(error);
             next(error);

        }
    }

      const getArticleById = async(req, res, next) => {
         try{
            const article = await ArticleModel.findById(req.params.id)

            if (!article){
                return res.status(404).json({
                    message: `Article with ${req.params.id} not found`
                })

         }
         
         return res.status(200).json({
            message: "Article found",
            data: article
         })
        
        }catch (error){
            console.error(error);
            next(error);
         };
        }


    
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
    // 1. Find the article first
    const article = await ArticleModel.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }

    // 2. Ownership check: block anyone who didn't create it
    if (article.userId.toString() !== req.userId) {
      return res.status(403).json({
        message: "Forbidden: You can only edit your own articles",
      });
    }

    // 3. Perform the update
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
    // 1. Find the article first
    const article = await ArticleModel.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }

    // 2. Ownership check: block anyone who didn't create it
    if (article.userId.toString() !== req.userId) {
      return res.status(403).json({
        message: "Forbidden: You can only delete your own articles",
      });
    }

    // 3. Perform the delete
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
        deleteArticleById

    }