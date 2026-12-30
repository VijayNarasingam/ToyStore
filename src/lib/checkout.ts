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

/** Returns the 10-digit Indian mobile number, or null when the phone is not valid. */
export function normalizeIndianPhone(phone: string): string | null {
  let digits = phone.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  }
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export function validateCheckout(values: CheckoutValues): CheckoutErrors {
  const errors: CheckoutErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Enter your full name.";
  }

  if (!normalizeIndianPhone(values.phone)) {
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

/* ---------- Full checkout form (address, payment and contact) ---------- */

export type PaymentMethod = "cod" | "upi" | "card";

export interface PaymentOption {
  id: PaymentMethod;
  label: string;
  description: string;
  available: boolean;
}

/** Only Cash on Delivery is available. UPI and Card are shown but blocked. */
export const PAYMENT_METHODS: readonly PaymentOption[] = [
  {
    id: "cod",
    label: "Cash on Delivery",
    description: "Pay in cash when your toys arrive.",
    available: true,
  },
  {
    id: "upi",
    label: "UPI",
    description: "Coming soon.",
    available: false,
  },
  {
    id: "card",
    label: "Card",
    description: "Coming soon.",
    available: false,
  },
];

export const DEFAULT_PAYMENT_METHOD: PaymentMethod = "cod";

export function isPaymentAvailable(method: string): boolean {
  return method === "cod";
}

export const UNAVAILABLE_PAYMENT_MESSAGE =
  "UPI and Card payments are coming soon. Choose Cash on Delivery.";

export interface CheckoutFormValues {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: PaymentMethod | "";
}

export type CheckoutFormErrors = Partial<Record<keyof CheckoutFormValues, string>>;

export const CHECKOUT_FORM_FIELD_ORDER: readonly (keyof CheckoutFormValues)[] = [
  "name",
  "phone",
  "address",
  "city",
  "state",
  "pincode",
  "paymentMethod",
];

export function isValidPincode(pincode: string): boolean {
  return /^[1-9]\d{5}$/.test(pincode.trim());
}

export function isPaymentMethod(value: string): value is PaymentMethod {
  return PAYMENT_METHODS.some((option) => option.id === value);
}

export function validateCheckoutForm(
  values: CheckoutFormValues,
): CheckoutFormErrors {
  const errors: CheckoutFormErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Enter your full name.";
  }

  if (!normalizeIndianPhone(values.phone)) {
    errors.phone = "Enter a 10-digit mobile number.";
  }

  if (values.address.trim().length < 5) {
    errors.address = "Enter your house number and street.";
  }

  if (values.city.trim().length < 2) {
    errors.city = "Enter your city.";
  }

  if (values.state.trim().length < 2) {
    errors.state = "Enter your state.";
  }

  if (!isValidPincode(values.pincode)) {
    errors.pincode = "Enter a 6-digit PIN code.";
  }

  if (!isPaymentMethod(values.paymentMethod)) {
    errors.paymentMethod = "Choose a payment method.";
  } else if (!isPaymentAvailable(values.paymentMethod)) {
    errors.paymentMethod = UNAVAILABLE_PAYMENT_MESSAGE;
  }

  return errors;
}

/** The first field to focus after a failed full checkout submit, in form order. */
export function firstInvalidFormField(
  errors: CheckoutFormErrors,
): keyof CheckoutFormValues | null {
  return CHECKOUT_FORM_FIELD_ORDER.find((field) => errors[field]) ?? null;
}

/** Creates a short, readable order reference like TB-7KQ2M9. */
export function createOrderRef(): string {
  const suffix = Math.random()
    .toString(36)
    .slice(2, 8)
    .toUpperCase()
    .padEnd(6, "0");
  return `TB-${suffix}`;
}
