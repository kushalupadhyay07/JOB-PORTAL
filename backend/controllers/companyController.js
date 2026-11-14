const Company = require("../models/Company");


const getCompanies = async (req, res) => {
  try {
    const { search, page: pageQuery, limit: limitQuery } = req.query;

    // 1. Pagination values
    const page = Number(pageQuery ?? 1);
    const requestedLimit = Number(limitQuery ?? 10);

    // 2. Validate page
    if (!Number.isSafeInteger(page) || page < 1) {
      return res.status(400).json({
        message: "Page must be a positive integer",
      });
    }

    // 3. Validate limit
    if (
      !Number.isSafeInteger(requestedLimit) ||
      requestedLimit < 1
    ) {
      return res.status(400).json({
        message: "Limit must be a positive integer",
      });
    }

    // Maximum 50 companies per request
    const limit = Math.min(requestedLimit, 50);

    // Calculate records to skip
    const skip = (page - 1) * limit;

    // 4. Base filter: only verified companies
    let filter = {
      verificationStatus: "verified",
    };

    // 5. Search by company name
    if (search) {
      filter.name = {
        $regex: search,
        $options: "i",
      };
    }

    // 6. Fetch total count and paginated companies
    const [totalCount, companies] = await Promise.all([
      Company.countDocuments(filter),

      Company.find(filter)
        .select(
          "name logo description website industry companySize verificationStatus"
        )
        .sort({ name: 1 })
        .skip(skip)
        .limit(limit),
    ]);

    // 7. Calculate total pages
    const totalPages = Math.ceil(totalCount / limit);

    // 8. Send response
    res.status(200).json({
      message: "Companies retrieved successfully",
      count: companies.length,
      totalCount,
      currentPage: page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1 && totalPages > 0,
      companies,
    });

  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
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