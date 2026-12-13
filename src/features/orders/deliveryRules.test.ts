import { validateDelivery } from "./deliveryRules";

const valid = {
  deliveryName: "Asha Rao",
  phone: "+91 98765-43210",
  address: "12 MG Road, Bengaluru",
  note: "",
};

const BAD_PHONE = "Enter a phone number with 7 to 15 digits. Spaces, dashes and a leading + are fine.";

describe("validateDelivery", () => {
  it("accepts a complete form", () => {
    expect(validateDelivery(valid)).toEqual({});
  });

  it.each([
    ["a blank name", { deliveryName: "  " }, { deliveryName: "Enter the name the rider should ask for." }],
    ["an 81-character name", { deliveryName: "a".repeat(81) }, { deliveryName: "Keep the name under 81 characters." }],
    ["a blank phone", { phone: " " }, { phone: "Enter a phone number so the rider can call you." }],
    ["a phone with letters", { phone: "98765 abcde" }, { phone: BAD_PHONE }],
    ["a 6-digit phone", { phone: "123456" }, { phone: BAD_PHONE }],
    ["a 16-digit phone", { phone: "1234567890123456" }, { phone: BAD_PHONE }],
    ["a 4-character address", { address: "12 M" }, { address: "Enter the house, street and area." }],
    ["a 301-character address", { address: "a".repeat(301) }, { address: "Keep the address under 301 characters." }],
    ["a 301-character note", { note: "n".repeat(301) }, { note: "Keep the note under 301 characters." }],
  ])("rejects %s", (_case, change, errors) => {
    expect(validateDelivery({ ...valid, ...change })).toEqual(errors);
  });

  it("accepts a 7-digit phone", () => {
    expect(validateDelivery({ ...valid, phone: "1234567" })).toEqual({});
  });
});
