export interface TreeNode {
  depth: number;
  name: string;
  isFolder: boolean;
}

export function parseAsciiTree(input: string): TreeNode[] {
  return input
    .split("\n")
    .map(l => l.replace(/\r/g, ""))
    .filter(Boolean)
    .filter(line => line.includes("──"))
    .map(line => {
      const depth = (line.match(/│   |    /g) || []).length;
      const name = line.replace(/.*── /, "").trim();
      return {
        depth,
        name: name.replace(/\/$/, ""),
        isFolder: name.endsWith("/")
      };
    });
}
