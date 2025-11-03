import { render } from "@testing-library/react";

import BouncingDots from "../index";

describe("BouncingDots", () => {
  it("renders without crashing", () => {
    const { container } = render(<BouncingDots />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it("renders three dots", () => {
    const { container } = render(<BouncingDots />);
    const dots = container.querySelectorAll("div");
    expect(dots).toHaveLength(4);
  });

  it("has animation properties on dots", () => {
    const { container } = render(<BouncingDots />);
    const dots = container.querySelectorAll("div");

    dots.forEach((dot, index) => {
      if (index > 0) {
        const computedStyle = window.getComputedStyle(dot);
        expect(computedStyle.animation).toBeTruthy();
      }
    });
  });
});
