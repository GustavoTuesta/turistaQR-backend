import { prisma } from "../../../shared/database/prisma.js";
import { UnauthorizedError } from "../../../shared/errors/app-error.js";
import { signAdminJwt } from "../../../shared/utils/jwt.js";
import { hashPassword, verifyPassword } from "../../../shared/utils/password.js";
import type { LoginInput } from "../schemas/auth.schema.js";

export interface AdminProfileDto {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface LoginResult {
  user: AdminProfileDto;
  accessToken: string;
}

export class AuthService {
  async login(input: LoginInput): Promise<LoginResult> {
    const normalizedEmail = input.email.trim().toLowerCase();

    let admin = await prisma.adminUser.findUnique({
      where: { email: normalizedEmail },
    });

    // Bootstrap first admin automatically if no admin users exist yet
    if (!admin) {
      const existingCount = await prisma.adminUser.count();
      const bootstrapEmail = (
        process.env.ADMIN_EMAIL || "admin@turistaqr.pe"
      )
        .trim()
        .toLowerCase();
      const bootstrapPassword =
        process.env.ADMIN_PASSWORD || "TuristaQRAdmin2026";
      const bootstrapName =
        process.env.ADMIN_NAME || "Administrador TuristaQR";

      if (
        existingCount === 0 &&
        normalizedEmail === bootstrapEmail &&
        input.password === bootstrapPassword
      ) {
        admin = await prisma.adminUser.create({
          data: {
            email: bootstrapEmail,
            name: bootstrapName,
            passwordHash: hashPassword(bootstrapPassword),
            role: "ADMIN",
            isActive: true,
          },
        });
      }
    }

    if (!admin || !admin.isActive) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const isPasswordValid = verifyPassword(input.password, admin.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const accessToken = signAdminJwt({
      sub: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });

    return {
      user: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
      accessToken,
    };
  }

  async getProfile(userId: string): Promise<AdminProfileDto> {
    const admin = await prisma.adminUser.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
      },
    });

    if (!admin || !admin.isActive) {
      throw new UnauthorizedError("Admin session is no longer active");
    }

    return {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    };
  }
}

export const authService = new AuthService();
