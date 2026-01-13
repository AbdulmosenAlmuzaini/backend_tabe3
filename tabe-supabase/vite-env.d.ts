/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_ADMIN_USERNAME: string
    readonly VITE_ADMIN_PASSWORD: string
    // more env variables...
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}
