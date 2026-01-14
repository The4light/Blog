// src/utils/cloudinary.js

// 🔑 REPLACE THESE WITH YOUR ACTUAL VALUES
const CLOUD_NAME = 'dl4b62svx';        // ← from Step 2
const UPLOAD_PRESET = 'unsigned_preset';          // ← from Step 3

/**
 * Uploads a file to Cloudinary
 * @param {File} file - The file to upload
 * @returns {Promise<string>} - The secure URL of the uploaded file
 */
export const uploadToCloudinary = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('cloud_name', CLOUD_NAME);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  const data = await response.json();

  if (data.error) {
    console.error('Cloudinary upload error:', data.error);
    throw new Error(data.error.message || 'Upload failed');
  }

  return data.secure_url; // e.g., https://res.cloudinary.com/dl4b62svx/image/upload/...
};