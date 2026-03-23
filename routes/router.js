const router = require("express").Router();
const controllers = require("../controllers/controllers.js");
const passport = require("passport");
const { storage } = require("../config/cloudinary");
const multer = require("multer");


const upload = multer({ storage: storage });

router.get("/", controllers.home);
router.get("/signup", controllers.signupGet);
router.get("/login", controllers.loginGet);
router.post("/signup", controllers.signupPost);
router.get("/dashboard", controllers.ensureAuth, controllers.dashboardGet);
router.post("/folders/create", controllers.createFolderPost);
router.get("/folders/:id/delete", controllers.deleteFolderGet);
router.post("/folders/:id/edit", controllers.editFolderPost);
router.get("/folders/:id/view", controllers.viewFolderGet);
router.post(
  "/folders/:id/file",
  upload.single("file"),
  controllers.fileUploadPost,
);
router.get("/files/:id/download", controllers.downloadFile);
router.get("/files/:id/delete", controllers.ensureAuth, controllers.deleteFile);
router.post("/login", (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) return next(err);

    if (!user) {
      const errors = {};
      if (info.message.toLowerCase().includes("username")) {
        errors.username = { msg: info.message };
      } else if (info.message.toLowerCase().includes("password")) {
        errors.password = { msg: info.message };
      } else {
        errors.form = { msg: info.message };
      }
      return res.render("index", {
        errors,
        old: req.body,
        view: "./partials/login.ejs",
      });
    }

    req.logIn(user, (err) => {
      if (err) return next(err);
      return res.redirect("/dashboard");
    });
  })(req, res, next);
});

router.get("/logout", (req, res) => {
  req.logout(() => {
    res.redirect("/");
  });
});

module.exports = router;
