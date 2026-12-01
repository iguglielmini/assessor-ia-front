import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

const config: Config = {
  clearMocks: true,
  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "!src/**/*.d.ts",
    // Componentes base no formato do shadcn/ui (gerados, sem regra de negócio).
    "!src/components/ui/**",
  ],
  coverageDirectory: "<rootDir>/coverage",
  coverageProvider: "v8",
  coverageReporters: ["text-summary", "text", "html", "json-summary"],
  // Padrão do time: 90% em tudo. Abaixo disso, "npm run test:coverage" falha.
  coverageThreshold: {
    global: { statements: 90, branches: 90, functions: 90, lines: 90 },
  },
  injectGlobals: false,
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^@test/(.*)$": "<rootDir>/tests/support/$1",
  },
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  testEnvironment: "jsdom",
  // Testes de tela percorrem fluxos inteiros com user-event; 5 s (o padrão) é pouco em máquina mais lenta.
  testTimeout: 30_000,
  testMatch: ["<rootDir>/tests/**/*.test.[jt]s?(x)"],
};

export default createJestConfig(config);
