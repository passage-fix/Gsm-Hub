// Runs a Zod schema on req.body or req.params and replaces them with the cleaned values.
// On failure it responds 400 with the list of field errors.
export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Some fields are invalid',
          details: result.error.issues.map((i) => ({
            field: i.path.join('.'),
            message: i.message,
          })),
        },
      });
    }
    req[source] = result.data;
    next();
  };
}
