class ClientError extends Error {
  constructor(message, statusCode = 400) {
    super(message);

    if (this.constructor.name === 'ClientError') {
      throw new Error('Cannot instantiate abstract class ClientError');
    }

    this.statusCode = statusCode;
  }
}

module.exports = ClientError;