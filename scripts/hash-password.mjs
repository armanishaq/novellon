// Usage: npm run hash:admin -- "your-password"
// Prints a bcrypt hash to paste into ADMIN_PASSWORD_HASH in .env.local
import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password) {
  console.error('Usage: npm run hash:admin -- "your-password"');
  process.exit(1);
}
console.log(bcrypt.hashSync(password, 10));
