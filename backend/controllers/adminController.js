const CompanyRequest = require("../models/CompanyRequest");
const Company = require("../models/Company");
const RecruiterCompanyRequest = require("../models/RecruiterCompanyRequest");
const RecruiterProfile = require("../models/RecruiterProfile");
const BranchRequest = require("../models/BranchRequest");
const Branch = require("../models/Branch");


// GET PENDING COMPANY REQUESTS
const getPendingCompanyRequests = async (req, res) => {

    try {

        const requests = await CompanyRequest.find({
            status: "pending"
        })
        .populate(
            "requestedBy",
            "name email role"
        )
        .sort({
            createdAt: -1
        });

        res.status(200).json({
            message: "Pending company requests retrieved successfully",
            count: requests.length,
            requests
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};
const approveCompanyRequest = async (req, res) => {

    try {

        const { id } = req.params;

        const request = await CompanyRequest.findOne({
            _id: id,
            status: "pending"
        });

        if (!request) {
            return res.status(404).json({
                message: "Pending company request not found"
            });
        }

        const company = await Company.create({
            name: request.companyName,
            website: request.website,
            description: request.description,
            industry: request.industry,
            companySize: request.companySize,
            officialDomains: request.officialDomains,
            verificationStatus: "verified",
            createdBy: req.user.userId
        });

        request.status = "approved";
        request.reviewedBy = req.user.userId;
        request.reviewedAt = new Date();
        request.createdCompany = company._id;

        await request.save();

        res.status(200).json({
            message: "Company request approved and company created successfully",
            company
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};


// REJECT COMPANY REQUEST
const rejectCompanyRequest = async (req, res) => {

    try {

        const { id } = req.params;
        const { rejectionReason } = req.body;

        const request = await CompanyRequest.findOne({
            _id: id,
            status: "pending"
        });

        if (!request) {
            return res.status(404).json({
                message: "Pending company request not found"
            });
        }

        if (!rejectionReason) {
            return res.status(400).json({
                message: "Rejection reason is required"
            });
        }

        request.status = "rejected";
        request.rejectionReason = rejectionReason;
        request.reviewedBy = req.user.userId;
        request.reviewedAt = new Date();

        await request.save();

        res.status(200).json({
            message: "Company request rejected successfully",
            request
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};
// GET PENDING RECRUITER-COMPANY REQUESTS
const getPendingRecruiterCompanyRequests = async (req, res) => {

    try {

        const requests = await RecruiterCompanyRequest.find({
            status: "pending"
        })
        .populate(
            "recruiter",
            "name email role"
        )
        .populate(
            "company",
            "name logo website verificationStatus"
        )
        .sort({
            createdAt: -1
        });

        res.status(200).json({
            message: "Pending recruiter company requests retrieved successfully",
            count: requests.length,
            requests
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};
// APPROVE RECRUITER-COMPANY REQUEST
const approveRecruiterCompanyRequest = async (req, res) => {

    try {

        const { id } = req.params;


        const request = await RecruiterCompanyRequest.findOne({
            _id: id,
            status: "pending"
        });

        if (!request) {
            return res.status(404).json({
                message: "Pending recruiter company request not found"
            });
        }


        const company = await Company.findById(request.company);

        if (!company) {
            return res.status(404).json({
                message: "Company not found"
            });
        }


        if (company.verificationStatus !== "verified") {
            return res.status(400).json({
                message: "Company is not verified"
            });
        }


        const recruiterProfile = await RecruiterProfile.findOne({
            user: request.recruiter
        });

        if (!recruiterProfile) {
            return res.status(404).json({
                message: "Recruiter profile not found"
            });
        }


        if (recruiterProfile.company) {
            return res.status(400).json({
                message: "Recruiter is already associated with a company"
            });
        }


        recruiterProfile.company = request.company;

        await recruiterProfile.save();


        request.status = "approved";
        request.reviewedBy = req.user.userId;
        request.reviewedAt = new Date();

        await request.save();


        res.status(200).json({
            message: "Recruiter company request approved successfully",
            request
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};
// REJECT RECRUITER-COMPANY REQUEST
const rejectRecruiterCompanyRequest = async (req, res) => {

    try {

        const { id } = req.params;
        const { rejectionReason } = req.body;


        const request = await RecruiterCompanyRequest.findOne({
            _id: id,
            status: "pending"
        });

        if (!request) {
            return res.status(404).json({
                message: "Pending recruiter company request not found"
            });
        }


        if (!rejectionReason) {
            return res.status(400).json({
                message: "Rejection reason is required"
            });
        }


        request.status = "rejected";
        request.rejectionReason = rejectionReason;
        request.reviewedBy = req.user.userId;
        request.reviewedAt = new Date();

        await request.save();


        res.status(200).json({
            message: "Recruiter company request rejected successfully",
            request
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};


// GET PENDING BRANCH REQUESTS
const getPendingBranchRequests = async (req, res) => {

    try {

        const requests = await BranchRequest.find({
            status: "pending"
        })
        .populate(
            "requestedBy",
            "name email role"
        )
        .populate(
            "company",
            "name logo website verificationStatus"
        )
        .sort({
            createdAt: -1
        });

        res.status(200).json({
            message: "Pending branch requests retrieved successfully",
            count: requests.length,
            requests
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};

// APPROVE BRANCH REQUEST
const approveBranchRequest = async (req, res) => {

    try {

        const { id } = req.params;


        const request = await BranchRequest.findOne({
            _id: id,
            status: "pending"
        });

        if (!request) {
            return res.status(404).json({
                message: "Pending branch request not found"
            });
        }


        const company = await Company.findById(request.company);

        if (!company) {
            return res.status(404).json({
                message: "Company not found"
            });
        }


        if (company.verificationStatus !== "verified") {
            return res.status(400).json({
                message: "Company is not verified"
            });
        }


        const existingBranch = await Branch.findOne({
            company: request.company,
            name: {
                $regex: `^${request.name}$`,
                $options: "i"
            }
        });

        if (existingBranch) {
            return res.status(400).json({
                message: "This branch already exists"
            });
        }


        const branch = await Branch.create({

            company: request.company,

            name: request.name,
            address: request.address,
            city: request.city,
            state: request.state,
            country: request.country,

            geo: request.geo,

            verificationStatus: "verified",
            isActive: true
        });


        request.status = "approved";
        request.reviewedBy = req.user.userId;
        request.reviewedAt = new Date();
        request.createdBranch = branch._id;

        await request.save();


        res.status(200).json({
            message: "Branch request approved and branch created successfully",
            branch
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};

// REJECT BRANCH REQUEST
const rejectBranchRequest = async (req, res) => {

    try {

        const { id } = req.params;
        const { rejectionReason } = req.body;


        const request = await BranchRequest.findOne({
            _id: id,
            status: "pending"
        });

        if (!request) {
            return res.status(404).json({
                message: "Pending branch request not found"
            });
        }


        if (!rejectionReason) {
            return res.status(400).json({
                message: "Rejection reason is required"
            });
        }


        request.status = "rejected";
        request.rejectionReason = rejectionReason;
        request.reviewedBy = req.user.userId;
        request.reviewedAt = new Date();

        await request.save();


        res.status(200).json({
            message: "Branch request rejected successfully",
            request
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};


module.exports = {
    getPendingCompanyRequests,
    approveCompanyRequest,
    rejectCompanyRequest,

    getPendingRecruiterCompanyRequests,
    approveRecruiterCompanyRequest,
    rejectRecruiterCompanyRequest,

    getPendingBranchRequests,
    approveBranchRequest,
    rejectBranchRequest
};


