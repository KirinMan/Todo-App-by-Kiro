/**
 * Simple test to verify Jest configuration
 */

describe("Simple Test", () => {
  it("should pass basic test", () => {
    expect(1 + 1).toBe(2);
  });

  it("should have access to DOM APIs", () => {
    const div = document.createElement("div");
    div.textContent = "Hello World";
    expect(div.textContent).toBe("Hello World");
  });
});
