/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the Fast Order API, e.g. `http://localhost:8080/`. Required. */
  readonly VITE_SERVER_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
