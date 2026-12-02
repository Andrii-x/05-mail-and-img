const createHttpError = require('http-errors');
const multer = require('multer');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter(req, file, callback) {
    if (!file.mimetype.startsWith('image/')) {
      return callback(createHttpError(400, 'Only images allowed'));
    }

    callback(null, true);
  },
});

module.exports = upload;