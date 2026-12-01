const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Captain documents upload
const documentStorage = new CloudinaryStorage({
  cloudinary,
  params: { folder: 'vegam/captain-documents', allowed_formats: ['jpg', 'jpeg', 'png', 'pdf'], transformation: [{ quality: 'auto' }] },
});

// Profile photos
const photoStorage = new CloudinaryStorage({
  cloudinary,
  params: { folder: 'vegam/profile-photos', allowed_formats: ['jpg', 'jpeg', 'png'], transformation: [{ width: 400, height: 400, crop: 'fill' }] },
});

// CMS images (banners, homepage)
const cmsStorage = new CloudinaryStorage({
  cloudinary,
  params: { folder: 'vegam/cms', allowed_formats: ['jpg', 'jpeg', 'png', 'webp'], transformation: [{ quality: 'auto', fetch_format: 'auto' }] },
});

// Support ticket attachments
const supportStorage = new CloudinaryStorage({
  cloudinary,
  params: { folder: 'vegam/support-attachments', allowed_formats: ['jpg', 'jpeg', 'png', 'pdf'] },
});

exports.uploadDocument = multer({ storage: documentStorage });
exports.uploadPhoto = multer({ storage: photoStorage });
exports.uploadCmsImage = multer({ storage: cmsStorage });
exports.uploadSupportFile = multer({ storage: supportStorage });

// Delete file from Cloudinary
exports.deleteFile = async (publicId) => {
  await cloudinary.uploader.destroy(publicId);
};
