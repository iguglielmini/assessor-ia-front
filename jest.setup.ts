import "@testing-library/jest-dom/jest-globals";
import { deserialize, serialize } from "node:v8";

process.env.NEXT_PUBLIC_API_MOCK = "false";

if (typeof globalThis.structuredClone !== "function") {
  globalThis.structuredClone = <T>(value: T) => deserialize(serialize(value)) as T;
}
