const CompanyRequest = require("../models/CompanyRequest");
const Company = require("../models/Company");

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


module.exports = {
    getPendingCompanyRequests,
    approveCompanyRequest,
    rejectCompanyRequest
};

