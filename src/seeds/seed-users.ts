import "reflect-metadata";

import { AppDataSource } from "../config/data-source";
import { User, UserRole } from "../entities/user.entity";
import { passwordService } from "../services/auth/password.service";

const seedUsers = [
  {
    name: "Admin User",
    email: "admin@bookmyvenue.com",
    phone: "9876543210",
    password: "Admin@123",
    role: UserRole.ADMIN,
  },
  {
    name: "Test Owner",
    email: "owner@bookmyvenue.com",
    phone: "9876543211",
    password: "Owner@123",
    role: UserRole.OWNER,
  },
  {
    name: "Test User",
    email: "user@bookmyvenue.com",
    phone: "9876543212",
    password: "User@123",
    role: UserRole.USER,
  },
];

const run = async () => {
  await AppDataSource.initialize();
  await AppDataSource.synchronize();

  const userRepository = AppDataSource.getRepository(User);

  for (const seedUser of seedUsers) {
    const existingUser = await userRepository.findOne({
      where: { email: seedUser.email },
    });
    const passwordHash = await passwordService.hash(seedUser.password);

    await userRepository.save({
      ...existingUser,
      name: seedUser.name,
      email: seedUser.email,
      phone: seedUser.phone,
      password: passwordHash,
      role: seedUser.role,
      isSuspended: false,
      isVerified: true,
    });

    console.log(`Seeded ${seedUser.role}: ${seedUser.email}`);
  }

  await AppDataSource.destroy();
};

run().catch(async (error) => {
  console.error("Failed to seed users", error);

  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
  }

  process.exit(1);
});
