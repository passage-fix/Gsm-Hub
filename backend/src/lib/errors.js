// A single error type for errors we expect (wrong password, not found, ...).
// The error handler turns it into a JSON response. Anything else becomes a generic 500.
export class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
