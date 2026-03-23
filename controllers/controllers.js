const queries = require("../db/queries.js");
const { body, validationResult, matchedData } = require("express-validator");
const bcrypt = require("bcryptjs");
const path = require("path");
const { cloudinary } = require("../config/cloudinary");

const home = async (req, res, next) => {
  res.render("index", {
    errors: {},
    old: {},
    view: "./partials/login.ejs",
  });
};

const signupGet = (req, res, next) => {
  res.render("index", {
    errors: {},
    old: {},
    view: "./partials/signup.ejs",
  });
};

const validate = [
  body("username").trim().notEmpty().withMessage("Username is required"),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 7 })
    .withMessage("Password must be at least 7 characters")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number")
    .matches(/[^A-Za-z0-9]/)
    .withMessage("Password must contain at least one symbol"),
  body("confirmPassword")
    .custom((value, { req }) => {
      return value === req.body.password;
    })
    .withMessage("Password doesn't match"),
];

const signupPost = [
  validate,
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render("index", {
        errors: errors.mapped(),
        old: req.body,
        view: "./partials/signup.ejs",
      });
    }
    const result = matchedData(req);
    const hashPassword = await bcrypt.hash(result.password, 10);
    try {
      await queries.addUser(result.username, hashPassword);
    } catch (error) {
      if (error.code === "P2002") {
        console.log(error.code);
        return res.render("index", {
          errors: {
            username: { msg: "username already taken!" },
          },
          old: req.body,
          view: "./partials/signup.ejs",
        });
      }
      return next(error);
    }
    res.redirect("/login");
  },
];

const loginGet = (req, res, next) => {
  res.render("index", {
    errors: {},
    old: {},
    view: "./partials/login.ejs",
  });
};

function ensureAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect("/login");
}

const dashboardGet = async (req, res, next) => {
  try {
    const folders = await queries.getFolders();
    res.render("index", {
      folders,
      view: "./partials/dashboard.ejs",
      errors: {},
      old: {},
    });
  } catch (error) {}
};

const createFolderPost = async (req, res) => {
  await queries.createFolder(req.body.name, req.user.id);

  res.redirect("/dashboard");
};

const deleteFolderGet = async (req, res, next) => {
  await queries.deleteFolder(Number(req.params.id));
  res.redirect("/dashboard");
};

const editFolderPost = async (req, res, next) => {
  await queries.updateFolder(Number(req.params.id), req.body.name);
  res.redirect("/dashboard");
};

const viewFolderGet = async (req, res, next) => {
  const folderId = Number(req.params.id);
  try {
    const files = await queries.getFiles(folderId);
    res.render("index", {
      folderId,
      files,
      view: "./partials/viewFolder.ejs",
      errors: {},
      old: {},
    });
  } catch (error) {}
};

const fileUploadPost = async (req, res, next) => {
  const fileUrl = req.file.path;
  const publicId = req.file.filename;
  const folderId = Number(req.params.id);
  try {
    await queries.addFile(
      Number(req.params.id),
      fileUrl,
      publicId,
      req.file.originalname,
      req.file.filename,
      req.file.size,
      res.user.id,
    );
    res.redirect(`/folders/${folderId}/view`);
  } catch (error) {
    console.error(error);
    return next(error);
  }
};

const downloadFile = async (req, res, next) => {
  const fileId = Number(req.params.id);

  try {
    const file = await queries.getFile(fileId);

    if (!file) {
      return res.status(404).send("File not found");
    }

    // 🔐 Optional: check ownership
    if (file.userId !== req.user.id) {
      return res.status(403).send("Unauthorized");
    }

    const downloadUrl = cloudinary.url(file.publicId, {
      resource_type: "auto",
      flags: "attachment",
      format: "original",
    });

    res.redirect(downloadUrl);
  } catch (error) {
    next(error);
  }
};

const deleteFile = async (req, res, next) => {
  try {
    const file = await queries.getFile(Number(req.params.id));

    if (!file) {
      return res.status(404).send("File not found");
    }

    await cloudinary.uploader.destroy(file.publicId);

    await queries.deleteFile(Number(req.params.id));

    res.redirect(`/folders/${file.folderId}/view`);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  home,
  signupGet,
  signupPost,
  loginGet,
  ensureAuth,
  dashboardGet,
  createFolderPost,
  deleteFolderGet,
  editFolderPost,
  viewFolderGet,
  fileUploadPost,
  downloadFile,
  deleteFile,
};
