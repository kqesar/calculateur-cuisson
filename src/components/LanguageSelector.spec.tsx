import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { LanguageSelector } from "./LanguageSelector";

// Mock useTranslation
const mockChangeLanguage = vi.fn();
const mockI18n = {
  changeLanguage: mockChangeLanguage,
  language: "fr",
};

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: mockI18n,
    t: (key: string, fallback?: string) => {
      const translations: Record<string, string> = {
        language_selector_label: "Choisir la langue",
      };
      return translations[key] || fallback || key;
    },
  }),
}));

describe("LanguageSelector", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockI18n.language = "fr";
  });

  it("should render language selector with correct testid", () => {
    render(<LanguageSelector />);

    const selector = screen.getByTestId("language-selector");
    expect(selector).toBeInTheDocument();
    expect(selector.tagName).toBe("SELECT");
  });

  it("should have French and English options", () => {
    render(<LanguageSelector />);

    const frOption = screen.getByRole("option", { name: "FR" });
    const enOption = screen.getByRole("option", { name: "EN" });

    expect(frOption).toBeInTheDocument();
    expect(enOption).toBeInTheDocument();
    expect(frOption).toHaveValue("fr");
    expect(enOption).toHaveValue("en");
  });

  it("should show French as selected by default", () => {
    render(<LanguageSelector />);

    const selector = screen.getByTestId("language-selector");
    expect(selector).toHaveValue("fr");
  });

  it("should show English as selected when language is en", () => {
    mockI18n.language = "en";
    render(<LanguageSelector />);

    const selector = screen.getByTestId("language-selector");
    expect(selector).toHaveValue("en");
  });

  it("should call changeLanguage when selecting French", () => {
    mockI18n.language = "en";
    render(<LanguageSelector />);

    const selector = screen.getByTestId("language-selector");
    fireEvent.change(selector, { target: { value: "fr" } });

    expect(mockChangeLanguage).toHaveBeenCalledWith("fr");
  });

  it("should call changeLanguage when selecting English", () => {
    render(<LanguageSelector />);

    const selector = screen.getByTestId("language-selector");
    fireEvent.change(selector, { target: { value: "en" } });

    expect(mockChangeLanguage).toHaveBeenCalledWith("en");
  });

  it("should have proper accessibility attributes", () => {
    render(<LanguageSelector />);

    const selector = screen.getByTestId("language-selector");
    expect(selector).toHaveAttribute("aria-label", "Choisir la langue");
    expect(selector).toHaveAttribute("id");

    // Check for screen reader label
    const label = screen.getByLabelText("Choisir la langue");
    expect(label).toBeInTheDocument();
  });

  it("should render accessible combobox with options structure", () => {
    render(<LanguageSelector />);

    const selector = screen.getByTestId("language-selector");
    expect(selector.tagName).toBe("SELECT");
    expect(selector.children.length).toBe(2);
  });

  it("should have screen reader only accessible label associated with select", () => {
    render(<LanguageSelector />);

    const srLabel = screen.getByText("Choisir la langue");
    const selector = screen.getByTestId("language-selector");
    expect(srLabel).toHaveClass("sr-only");
    expect(srLabel.getAttribute("for")).toBe(selector.getAttribute("id"));
  });

  it("should render inside a structural container without breaking layout", () => {
    const { container } = render(<LanguageSelector />);

    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper).toBeInTheDocument();
    expect(wrapper.contains(screen.getByTestId("language-selector"))).toBe(
      true,
    );
  });
});
