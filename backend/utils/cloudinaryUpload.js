const cloudinary = require("../config/cloudinary");

const uploadToCloudinary = (file, options = {}) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder,
        public_id: options.public_id,
        resource_type: options.resource_type,
        type: options.type || "upload",
        overwrite: options.overwrite ?? false,
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      },
    );

    uploadStream.end(file.buffer);
  });
};

module.exports = uploadToCloudinary;
