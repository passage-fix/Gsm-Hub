// IMEI = 15 digits. The last digit is a check digit computed with the Luhn algorithm.
// Luhn catches most typing mistakes before we ever send the request anywhere.
export function isValidImei(value) {
  if (!/^\d{15}$/.test(value)) return false;

  let sum = 0;
  for (let i = 0; i < 15; i++) {
    let digit = Number(value[i]);
    // Double every second digit, counting from the right (the check digit is position 14).
    if ((14 - i) % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}
