import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { logger } from "./logger";

describe("logger", () => {
  const originalConsoleLog = console.log;
  const originalConsoleInfo = console.info;
  const originalConsoleWarn = console.warn;
  const originalConsoleError = console.error;
  const originalConsoleDebug = console.debug;

  beforeEach(() => {
    console.log = vi.fn();
    console.info = vi.fn();
    console.warn = vi.fn();
    console.error = vi.fn();
    console.debug = vi.fn();
  });

  afterEach(() => {
    console.log = originalConsoleLog;
    console.info = originalConsoleInfo;
    console.warn = originalConsoleWarn;
    console.error = originalConsoleError;
    console.debug = originalConsoleDebug;
    vi.unstubAllEnvs();
  });

  it("should log, info, debug, warn and error when DEV is true", () => {
    vi.stubEnv("DEV", true as any);

    logger.log("test log");
    expect(console.log).toHaveBeenCalledWith("test log");

    logger.info("test info");
    expect(console.info).toHaveBeenCalledWith("test info");

    logger.debug("test debug");
    expect(console.debug).toHaveBeenCalledWith("test debug");

    logger.warn("test warn");
    expect(console.warn).toHaveBeenCalledWith("test warn");

    logger.error("test error");
    expect(console.error).toHaveBeenCalledWith("test error");
  });

  it("should not log, info, or debug when DEV is false, but should warn and error", () => {
    vi.stubEnv("DEV", false as any);

    logger.log("test log");
    expect(console.log).not.toHaveBeenCalled();

    logger.info("test info");
    expect(console.info).not.toHaveBeenCalled();

    logger.debug("test debug");
    expect(console.debug).not.toHaveBeenCalled();

    logger.warn("test warn");
    expect(console.warn).toHaveBeenCalledWith("test warn");

    logger.error("test error");
    expect(console.error).toHaveBeenCalledWith("test error");
  });
});
