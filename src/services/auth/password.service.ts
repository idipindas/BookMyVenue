import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

class PasswordService {
  hash(password: string) {
    return bcrypt.hash(password, SALT_ROUNDS);
  }

  compare(password: string, passwordHash: string) {
    return bcrypt.compare(password, passwordHash);
  }
}

export const passwordService = new PasswordService();
