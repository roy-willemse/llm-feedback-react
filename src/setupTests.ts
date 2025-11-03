import "@testing-library/jest-dom";
import { TextEncoder } from "node:util";

// Polyfill for TextEncoder
global.TextEncoder = TextEncoder;
