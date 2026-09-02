const express = require("express");

const {
    getCompanies,
    getCompanyById
} = require("../controllers/companyController");

const companyRouter = express.Router();


// GET ALL VERIFIED COMPANIES
companyRouter.get(
    "/companies",
    getCompanies
);


// GET SINGLE VERIFIED COMPANY
companyRouter.get(
    "/companies/:id",
    getCompanyById
);

module.exports = companyRouter;