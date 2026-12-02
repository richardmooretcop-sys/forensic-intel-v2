/// <reference types="vite/client" />

declare module 'spark-md5' {
  class SparkMD5 {
    constructor()
    append(str: string): this
    end(raw?: boolean): string
    static ArrayBuffer: {
      new (): {
        append(arr: ArrayBuffer): void
        end(raw?: boolean): string
      }
      hash(arr: ArrayBuffer, raw?: boolean): string
    }
  }
  export default SparkMD5
}
