const Company = require("../models/Company");

const getCompanies = async (req, res) => {
    try {
        const { search } = req.query;      

        let filter = {
            verificationStatus: "verified"
        };

        if (search) {
            filter.name = {
                $regex: search,        
                $options: "i"
            };
        }

        const companies = await Company.find(filter)
            .select(
                "name logo description website industry companySize verificationStatus"
            )
            .sort({ name: 1 });

        res.status(200).json({
            message: "Companies retrieved successfully",
            count: companies.length,
            companies
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

const getCompanyById = async (req, res) => {
    try {
        const { id } = req.params;

        const company = await Company.findOne({
            _id: id,
            verificationStatus: "verified"
        }).select(
            "name logo description website industry companySize verificationStatus"
        );

        if (!company) {
            return res.status(404).json({
                message: "Company not found"
            });
        }

        res.status(200).json({
            message: "Company retrieved successfully",
            company
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

module.exports = {
    getCompanies,
    getCompanyById
};