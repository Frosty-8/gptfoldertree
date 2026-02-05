import * as fs from "fs";
import * as path from "path";

let TEMPLATE_ROOT = "";

export function setTemplateRoot(extensionPath: string) {
  TEMPLATE_ROOT = path.join(extensionPath, "templates");
}

export function listTemplates(): string[] {
  if (!fs.existsSync(TEMPLATE_ROOT)) return [];

  return fs
    .readdirSync(TEMPLATE_ROOT, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name);
}

export function loadTemplateTree(templateName: string): string {
  return fs.readFileSync(
    path.join(TEMPLATE_ROOT, templateName, "tree.txt"),
    "utf-8"
  );
}

export function loadTemplateFile(
  templateName: string,
  fileName: string
): string | null {
  const filePath = path.join(
    TEMPLATE_ROOT,
    templateName,
    `${fileName}.tpl`
  );

  return fs.existsSync(filePath)
    ? fs.readFileSync(filePath, "utf-8")
    : null;
}
