declare module 'json2csv' {
  export function parse(
    data: Record<string, unknown>[],
  ): string;
}
