const Branch = require("../models/Branch");
const Company = require("../models/Company");


// CREATE BRANCH
const createBranch = async (req, res) => {

    try {

        const {
            company,
            name,
            address,
            city,
            state,
            country,
            geo
        } = req.body;


        // Check company exists
        const existingCompany = await Company.findById(company);

        if (!existingCompany) {
            return res.status(404).json({
                message: "Company not found"
            });
        }


        // Company must be verified
        if (existingCompany.verificationStatus !== "verified") {
            return res.status(400).json({
                message: "Branch can only be added to a verified company"
            });
        }


        const branch = await Branch.create({
            company,
            name,
            address,
            city,
            state,
            country,
            geo
        });


        res.status(201).json({
            message: "Branch created successfully",
            branch
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};


// GET ACTIVE BRANCHES OF A COMPANY
const getCompanyBranches = async (req, res) => {

    try {

        const { companyId } = req.params;


        const company = await Company.findOne({
            _id: companyId,
            verificationStatus: "verified"
        });

        if (!company) {
            return res.status(404).json({
                message: "Company not found"
            });
        }


        const branches = await Branch.find({
            company: companyId,
            isActive: true,
            verificationStatus: "verified"
        })
        .sort({
            name: 1
        });


        res.status(200).json({
            message: "Company branches retrieved successfully",
            count: branches.length,
            branches
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};


// UPDATE BRANCH
const updateBranch = async (req, res) => {

    try {

        const { id } = req.params;

        const {
            name,
            address,
            city,
            state,
            country,
            geo
        } = req.body;


        const branch = await Branch.findById(id);

        if (!branch) {
            return res.status(404).json({
                message: "Branch not found"
            });
        }


        branch.name = name ?? branch.name;
        branch.address = address ?? branch.address;
        branch.city = city ?? branch.city;
        branch.state = state ?? branch.state;
        branch.country = country ?? branch.country;
        branch.geo = geo ?? branch.geo;

        await branch.save();


        res.status(200).json({
            message: "Branch updated successfully",
            branch
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};


// DEACTIVATE BRANCH
const deactivateBranch = async (req, res) => {

    try {

        const { id } = req.params;

        const branch = await Branch.findById(id);

        if (!branch) {
            return res.status(404).json({
                message: "Branch not found"
            });
        }


        branch.isActive = false;

        await branch.save();


        res.status(200).json({
            message: "Branch deactivated successfully",
            branch
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};


module.exports = {
    createBranch,
    getCompanyBranches,
    updateBranch,
    deactivateBranch
};