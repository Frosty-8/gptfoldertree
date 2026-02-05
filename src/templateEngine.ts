import * as path from "path";
import { BUILTIN_TEMPLATES } from "./templates";

export function resolveTemplate(filePath: string): string {
  const ext = path.extname(filePath);
  const name = path.basename(filePath);

  return BUILTIN_TEMPLATES[ext]?.(name) ?? "";
}
