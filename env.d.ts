/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_NEURAL_FORTRESS_URL: string;
  readonly VITE_NEURAL_FORTRESS_KEY: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<{}, {}, any>;
  export default component;
}
