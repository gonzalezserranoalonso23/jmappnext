export type UserDocument = {
  id: string;
  fullName: string;
  username: string;
  passwordHash: string;
  isAdmin: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type PublicUser = Omit<UserDocument, "passwordHash">;

export function toPublicUser(user: UserDocument): PublicUser {
  const { passwordHash: _passwordHash, ...publicUser } = user;
  return publicUser;
}
