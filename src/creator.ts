import * as fs from "fs";
import * as path from "path";
import { TreeNode } from "./parser";
import { resolveTemplate } from "./templateEngine";
import { loadTemplateFile } from "./templateLoader";
import { applyVariables } from "./templateApplier";

function getFileContent(
  fullPath: string,
  template?: string,
  variables?: Record<string, string>
): string {
  if (template) {
    const fileName = path.basename(fullPath);
    const tpl = loadTemplateFile(template, fileName);

    if (tpl) {
      return applyVariables(tpl, variables || {});
    }
  }

  // fallback to extension-based boilerplate
  return resolveTemplate(fullPath);
}

export function createStructure(
  nodes: TreeNode[],
  rootDir: string,
  options?: {
    template?: string;
    variables?: Record<string, string>;
  }
) {
  const stack: string[] = [];

  for (const node of nodes) {
    while (stack.length > node.depth) stack.pop();

    const parent = stack.length ? stack[stack.length - 1] : rootDir;
    const target = path.join(parent, node.name);

    if (node.isFolder) {
      fs.mkdirSync(target, { recursive: true });
      stack.push(target);
    } else {
      fs.mkdirSync(parent, { recursive: true });

      const content = getFileContent(
        target,
        options?.template,
        options?.variables
      );

      fs.writeFileSync(target, content, { flag: "wx" });
    }
  }
}
