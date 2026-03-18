import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      roles: string[];
      employeeId: string;
      designation: string | null;
      division: string | null;
    };
  }

  interface User {
    id: string;
    roles: string[];
    employeeId: string;
    designation: string | null;
    division: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    roles: string[];
    employeeId: string;
    designation: string | null;
    division: string | null;
  }
}
