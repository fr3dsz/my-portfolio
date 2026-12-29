// The studio has no @types/node, so this declares only what the scripts use.
declare const process: {argv: string[]; exitCode?: number}

declare module 'node:crypto' {
  export function createHash(algorithm: 'sha1'): {
    update(data: Uint8Array): {digest(encoding: 'hex'): string}
  }
}

declare module 'node:fs/promises' {
  export function mkdir(path: URL, options: {recursive: true}): Promise<unknown>
  export function readFile(path: URL): Promise<Uint8Array>
  export function writeFile(path: URL, data: string, options: {flag: 'wx'}): Promise<void>
}

declare module 'node:url' {
  export function fileURLToPath(url: URL): string
}
