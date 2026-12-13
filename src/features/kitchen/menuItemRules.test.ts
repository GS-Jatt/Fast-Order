import { aMenuItem } from "../../test/builders";
import { formFromItem, menuItemBody, validateMenuItem, type MenuItemForm } from "./menuItemRules";

function aDishForm(change: Partial<MenuItemForm> = {}): MenuItemForm {
  return {
    name: "Margherita",
    categoryId: "1",
    price: "249",
    description: "Tomato, mozzarella and basil.",
    imageUrl: "https://images.unsplash.com/margherita.jpg",
    ingredients: "tomato, mozzarella, basil",
    isVeg: true,
    soldOut: false,
    ...change,
  };
}

const PRICE_ERROR = { price: "Enter a price from ₹0.01 to ₹10,000, like 249 or 249.50." };
const PHOTO_ERROR = { imageUrl: "Use an https photo link from images.unsplash.com or upload.wikimedia.org." };
const INGREDIENTS_ERROR = { ingredients: "Up to 12 ingredients, each under 41 characters." };

describe("validateMenuItem", () => {
  it("accepts a complete dish", () => {
    expect(validateMenuItem(aDishForm())).toEqual({});
  });

  it("asks for a name when it is only spaces", () => {
    expect(validateMenuItem(aDishForm({ name: "   " }))).toEqual({ name: "Give the dish a name." });
  });

  it("accepts a name of 80 characters", () => {
    expect(validateMenuItem(aDishForm({ name: "a".repeat(80) }))).toEqual({});
  });

  it("rejects a name of 81 characters", () => {
    expect(validateMenuItem(aDishForm({ name: "a".repeat(81) }))).toEqual({
      name: "Keep the name under 81 characters.",
    });
  });

  it("counts a name's characters, not its UTF-16 units, as the API does", () => {
    expect(validateMenuItem(aDishForm({ name: "🍕".repeat(80) }))).toEqual({});
  });

  it("asks for a category when none is chosen", () => {
    expect(validateMenuItem(aDishForm({ categoryId: "" }))).toEqual({ categoryId: "Choose a category." });
  });

  it.each(["0.01", "249", "249.50", "10000"])("accepts a price of %j", (price) => {
    expect(validateMenuItem(aDishForm({ price }))).toEqual({});
  });

  it.each(["", "0", "10000.01", "249.505", "-5", "12abc", "1e3"])("rejects a price of %j", (price) => {
    expect(validateMenuItem(aDishForm({ price }))).toEqual(PRICE_ERROR);
  });

  it("accepts a description of 300 characters", () => {
    expect(validateMenuItem(aDishForm({ description: "a".repeat(300) }))).toEqual({});
  });

  it("rejects a description of 301 characters", () => {
    expect(validateMenuItem(aDishForm({ description: "a".repeat(301) }))).toEqual({
      description: "Keep the description under 301 characters.",
    });
  });

  it("accepts 12 ingredients", () => {
    expect(validateMenuItem(aDishForm({ ingredients: "a, b, c, d, e, f, g, h, i, j, k, l" }))).toEqual({});
  });

  it("rejects 13 ingredients", () => {
    expect(validateMenuItem(aDishForm({ ingredients: "a, b, c, d, e, f, g, h, i, j, k, l, m" }))).toEqual(
      INGREDIENTS_ERROR,
    );
  });

  it("accepts an ingredient of 40 characters", () => {
    expect(validateMenuItem(aDishForm({ ingredients: `basil, ${"a".repeat(40)}` }))).toEqual({});
  });

  it("rejects an ingredient of 41 characters", () => {
    expect(validateMenuItem(aDishForm({ ingredients: `basil, ${"a".repeat(41)}` }))).toEqual(INGREDIENTS_ERROR);
  });

  it("does not count empty entries between commas as ingredients", () => {
    expect(validateMenuItem(aDishForm({ ingredients: "a,, b, c, d, e, f, g, h, i, j, k, l, ," }))).toEqual({});
  });
});

describe("validateMenuItem photo link, matching the API's is_allowed_image", () => {
  it.each([
    "https://images.unsplash.com/photo.jpg?w=800",
    "https://upload.wikimedia.org/a/b.jpg",
    "https://images.unsplash.com",
    "  https://images.unsplash.com/photo.jpg  ",
  ])("accepts %j", (imageUrl) => {
    expect(validateMenuItem(aDishForm({ imageUrl }))).toEqual({});
  });

  it.each([
    "https://Images.Unsplash.com/x",
    "https://images.unsplash.com:443/x",
    "HTTPS://images.unsplash.com/x",
    "https://:secret@images.unsplash.com/x",
    "https://images.unsplash.com\\evil.example.com/x",
    "https://images.unsplash.com/a b.jpg",
    "https://images.unsplash.com:8443/photo.jpg",
    "https://images.unsplash.com@evil.example.com/",
    "https://images.unsplash.com.evil.example.com/",
    "http://images.unsplash.com/photo.jpg",
    "images.unsplash.com/photo.jpg",
    "",
  ])("rejects %j", (imageUrl) => {
    expect(validateMenuItem(aDishForm({ imageUrl }))).toEqual(PHOTO_ERROR);
  });

  it("accepts a photo link of 500 characters", () => {
    expect(validateMenuItem(aDishForm({ imageUrl: `https://images.unsplash.com/${"a".repeat(472)}` }))).toEqual({});
  });

  it("rejects a photo link of 501 characters", () => {
    expect(validateMenuItem(aDishForm({ imageUrl: `https://images.unsplash.com/${"a".repeat(473)}` }))).toEqual(
      PHOTO_ERROR,
    );
  });
});

describe("menuItemBody", () => {
  it("converts rupees and paise to integer paise", () => {
    expect(menuItemBody(aDishForm({ price: "249.50" })).pricePaise).toBe(24950);
  });

  it("converts a price without floating-point error", () => {
    expect(menuItemBody(aDishForm({ price: "0.29" })).pricePaise).toBe(29);
  });

  it("splits ingredients on commas, trimming each and dropping empty ones", () => {
    expect(menuItemBody(aDishForm({ ingredients: " tomato ,mozzarella,, basil leaves , " })).ingredients).toEqual([
      "tomato",
      "mozzarella",
      "basil leaves",
    ]);
  });

  it("sends trimmed text and the category as a number", () => {
    const form = aDishForm({
      name: "  Margherita ",
      categoryId: "3",
      description: " Tomato and basil. ",
      imageUrl: " https://images.unsplash.com/m.jpg ",
      isVeg: false,
      soldOut: true,
    });

    expect(menuItemBody(form)).toEqual({
      name: "Margherita",
      categoryId: 3,
      pricePaise: 24900,
      description: "Tomato and basil.",
      imageUrl: "https://images.unsplash.com/m.jpg",
      ingredients: ["tomato", "mozzarella", "basil"],
      isVeg: false,
      soldOut: true,
    });
  });
});

describe("formFromItem", () => {
  it("fills the form from a dish", () => {
    const dish = aMenuItem({ categoryId: 2, pricePaise: 24950, ingredients: ["tomato", "basil"], isVeg: false });

    expect(formFromItem(dish, 1)).toEqual({
      name: "Margherita",
      categoryId: "2",
      price: "249.5",
      description: "Tomato, mozzarella and basil.",
      imageUrl: "https://images.unsplash.com/margherita.jpg",
      ingredients: "tomato, basil",
      isVeg: false,
      soldOut: false,
    });
  });

  it("starts a new dish blank, vegetarian, in the default category", () => {
    expect(formFromItem(undefined, 4)).toEqual({
      name: "",
      categoryId: "4",
      price: "",
      description: "",
      imageUrl: "",
      ingredients: "",
      isVeg: true,
      soldOut: false,
    });
  });
});
