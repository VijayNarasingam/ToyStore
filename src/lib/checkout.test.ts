import { describe, expect, it } from "vitest";
import {
  firstInvalidField,
  validateCheckout,
  type CheckoutValues,
} from "./checkout";

const valid: CheckoutValues = {
  name: "Ananya Sharma",
  phone: "98765 43210",
  address: "12 MG Road, Bengaluru 560001",
};

describe("validateCheckout", () => {
  it("accepts a complete form with spacing in the phone number", () => {
    expect(validateCheckout(valid)).toEqual({});
  });

  it("accepts a phone number with a +91 country code", () => {
    expect(validateCheckout({ ...valid, phone: "+91 98765 43210" })).toEqual({});
    expect(validateCheckout({ ...valid, phone: "919876543210" })).toEqual({});
  });

  it("reports every empty field at once", () => {
    expect(validateCheckout({ name: "", phone: "", address: "" })).toEqual({
      name: "Enter your full name.",
      phone: "Enter a 10-digit mobile number.",
      address: "Enter your full address, including city and PIN code.",
    });
  });

  it("rejects short names and trims spaces first", () => {
    expect(validateCheckout({ ...valid, name: " A " }).name).toBe(
      "Enter your full name.",
    );
  });

  it("rejects phone numbers that are too short, too long or start below 6", () => {
    for (const phone of ["98765", "98765432101", "5876543210", "12345"]) {
      expect(validateCheckout({ ...valid, phone }).phone).toBe(
        "Enter a 10-digit mobile number.",
      );
    }
  });

  it("rejects short addresses and trims spaces first", () => {
    expect(validateCheckout({ ...valid, address: "  short  " }).address).toBe(
      "Enter your full address, including city and PIN code.",
    );
  });
});

describe("firstInvalidField", () => {
  it("returns null when there are no errors", () => {
    expect(firstInvalidField({})).toBeNull();
  });

  it("returns the first field in form order", () => {
    expect(
      firstInvalidField({ address: "x", phone: "y", name: "z" }),
    ).toBe("name");
    expect(firstInvalidField({ address: "x", phone: "y" })).toBe("phone");
    expect(firstInvalidField({ address: "x" })).toBe("address");
  });
});
