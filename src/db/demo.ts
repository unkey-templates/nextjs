export const DEMO_PASSWORD = "northwind-demo";

export const DEMO_WORKSPACE = {
  name: "Northwind",
  slug: "northwind",
};

export const DEMO_OWNER = {
  name: "Avery Chen",
  email: "avery@northwind.dev",
  role: "owner" as const,
};

export const DEMO_USERS = [
  DEMO_OWNER,
  {
    name: "Jordan Hale",
    email: "jordan@northwind.dev",
    role: "member" as const,
  },
  {
    name: "Sam Okonkwo",
    email: "sam@northwind.dev",
    role: "member" as const,
  },
];
