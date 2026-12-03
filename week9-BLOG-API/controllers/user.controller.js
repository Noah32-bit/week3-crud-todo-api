const UserModel = require("../models/user.model.js");
const cloudinary = require("../database/cloudinary.js");
const fs = require("fs");

const joi = require("joi");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const registerUser = async (req, res, next) => {
  const registerSchema = joi.object({
    name: joi.string().min(2).required(),
    email: joi.string().email().required(),
    password: joi.string().required(),
  });

  const { error } = registerSchema.validate(req.body);
  if (error) {
    if (req.file) fs.unlinkSync(req.file.path);
    return res.status(400).json({ message: error.details[0].message });
  }

  try {
    const { email, password, name } = req.body;

    const existingUser = await UserModel.findOne({ email: email });
    if (existingUser) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: "user already exists" });
    }

    let avatarUrl = "";
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "blog_avatars",
      });
      avatarUrl = result.secure_url;
      fs.unlinkSync(req.file.path);
    }

    const salt = await bcrypt.genSalt(12);
    const hashed = await bcrypt.hash(password, salt);

    const user = new UserModel({
      email: email,
      password: hashed,
      name: name,
      avatar: avatarUrl,
    });

    await user.save();

    return res.status(201).json({
      message: "user registered successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  const loginSchema = joi.object({
    email: joi.string().email().required(),
    password: joi.string().required(),
  });

  const { error } = loginSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  try {
    const { email, password } = req.body;

    const user = await UserModel.findOne({ email: email });
    if (!user) {
      return res.status(400).json({ message: "user does not exist" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "invalid credentials" });
    }

    const token = jwt.sign(
      { userId: user._id, name: user.name, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "logged in ",
      user,
      token,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { loginUser, registerUser };