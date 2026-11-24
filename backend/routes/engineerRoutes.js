const express = require("express");
const { listApprovedEngineers } = require("../controllers/engineerController");

const router = express.Router();

router.get("/", listApprovedEngineers);

module.exports = router;