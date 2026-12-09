// Builds the "SET col = $1, col2 = $2" part of an UPDATE statement.
// Only column names listed in `allowed` can be used. User input only ever becomes a
// parameter value ($n), never part of the SQL text. This is what keeps PATCH endpoints safe.
export function buildUpdateSet(patch, allowed) {
  const sets = [];
  const values = [];

  for (const column of allowed) {
    if (patch[column] !== undefined) {
      values.push(patch[column]);
      sets.push(`${column} = $${values.length}`);
    }
  }

  return { sets, values };
}
