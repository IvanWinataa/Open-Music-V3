const Joi = require('joi');
const InvariantError = require('../../exceptions/InvariantError');

const ExportPlaylistPayloadSchema = Joi.object({
  targetEmail: Joi.string().email().required(),
});

const ExportsValidator = {
  validateExportNotesPayload: (payload) => {
    const { error } = ExportPlaylistPayloadSchema.validate(payload);
    if (error) {
      throw new InvariantError(error.message);
    }
  },
};

module.exports = ExportsValidator;
