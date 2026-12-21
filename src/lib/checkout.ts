export interface CheckoutValues {
  name: string;
  phone: string;
  address: string;
}

export type CheckoutErrors = Partial<Record<keyof CheckoutValues, string>>;

export const CHECKOUT_FIELD_ORDER: readonly (keyof CheckoutValues)[] = [
  "name",
  "phone",
  "address",
];

export function validateCheckout(values: CheckoutValues): CheckoutErrors {
  const errors: CheckoutErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Enter your full name.";
  }

  let digits = values.phone.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  }
  if (!/^[6-9]\d{9}$/.test(digits)) {
    errors.phone = "Enter a 10-digit mobile number.";
  }

  if (values.address.trim().length < 10) {
    errors.address = "Enter your full address, including city and PIN code.";
  }

  return errors;
}

/** The first field to focus after a failed checkout submit, in form order. */
export function firstInvalidField(
  errors: CheckoutErrors,
): keyof CheckoutValues | null {
  return CHECKOUT_FIELD_ORDER.find((field) => errors[field]) ?? null;
}
