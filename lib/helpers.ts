export type UserValidationValues = {
  fullName: string;
  username: string;
  password: string;
};

export type UserValidationErrors = Partial<Record<keyof UserValidationValues, string>>;

export function validateUserFields(
  values: UserValidationValues,
  passwordRequired = true,
): UserValidationErrors {
  const errors: UserValidationErrors = {};
  if (values.fullName.trim().length < 10) errors.fullName = 'Escribe el nombre completo';
  if (values.username.trim().length < 6) errors.username = 'Mínimo 6 caracteres';
  if (passwordRequired && values.password.length < 8) errors.password = 'Mínimo 8 caracteres';
  if (!passwordRequired && values.password.length > 0 && values.password.length < 8)
    errors.password = 'Mínimo 8 caracteres';
  return errors;
}

export type SupplierValidationValues = {
  name: string;
};

export type SupplierValidationErrors = Partial<Record<keyof SupplierValidationValues, string>>;

export function validateSupplierFields(
  values: SupplierValidationValues,
): SupplierValidationErrors {
  const errors: SupplierValidationErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = 'Escribe el nombre del proveedor';
  }

  return errors;
}

export type CategoryValidationValues = {
  name: string;
};

export type CategoryValidationErrors = Partial<Record<keyof CategoryValidationValues, string>>;

export function validateCategoryFields(
  values: CategoryValidationValues,
): CategoryValidationErrors {
  const errors: CategoryValidationErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = 'Escribe el nombre de la categoría';
  }

  return errors;
}
