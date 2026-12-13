import { Route, Routes, useLocation } from "react-router-dom";
import { screen } from "@testing-library/react";
import { aCustomer, aStaffMember, renderWithStore, signedInAs } from "../../test/renderWithStore";
import RequireAuth from "./RequireAuth";
import RequireStaff from "./RequireStaff";

function LoginPage() {
  const { search } = useLocation();
  return <p>Login page {search}</p>;
}

function routes() {
  return (
    <Routes>
      <Route path="/orders" element={<RequireAuth><p>Your orders</p></RequireAuth>} />
      <Route path="/kitchen" element={<RequireStaff><p>Kitchen board</p></RequireStaff>} />
      <Route path="/login" element={<LoginPage />} />
    </Routes>
  );
}

describe("RequireAuth", () => {
  it("sends a signed-out visitor to sign in, remembering the page", () => {
    renderWithStore(routes(), { route: "/orders" });

    expect(screen.getByText("Login page ?next=%2Forders")).toBeInTheDocument();
  });

  it("shows the page when signed in", () => {
    renderWithStore(routes(), { route: "/orders", auth: signedInAs(aCustomer) });

    expect(screen.getByText("Your orders")).toBeInTheDocument();
  });
});

describe("RequireStaff", () => {
  it("sends a signed-out visitor to sign in", () => {
    renderWithStore(routes(), { route: "/kitchen" });

    expect(screen.getByText("Login page ?next=%2Fkitchen")).toBeInTheDocument();
  });

  it("shows a customer the not-found page, not the board", () => {
    renderWithStore(routes(), { route: "/kitchen", auth: signedInAs(aCustomer) });

    expect(screen.getByRole("heading", { name: "This page isn't on the menu" })).toBeInTheDocument();
    expect(screen.queryByText("Kitchen board")).not.toBeInTheDocument();
  });

  it("shows staff the board", () => {
    renderWithStore(routes(), { route: "/kitchen", auth: signedInAs(aStaffMember) });

    expect(screen.getByText("Kitchen board")).toBeInTheDocument();
  });
});
