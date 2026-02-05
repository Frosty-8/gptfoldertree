import * as vscode from "vscode";
import { parseAsciiTree } from "./parser";
import { createStructure } from "./creator";
import {
  listTemplates,
  loadTemplateTree,
  setTemplateRoot
} from "./templateLoader";

export function activate(context: vscode.ExtensionContext) {

  // ✅ initialize template root correctly
  setTemplateRoot(context.extensionPath);

  // ===============================
  // COMMAND 1: Create from ASCII Tree
  // ===============================
  const createFromTree = vscode.commands.registerCommand(
    "gpt-folder-tree.create",
    async () => {
      const text =
        (await vscode.env.clipboard.readText()) ||
        (await vscode.window.showInputBox({
          prompt: "Paste ASCII folder tree"
        }));

      if (!text) return;

      const root = vscode.workspace.workspaceFolders?.[0];
      if (!root) {
        vscode.window.showErrorMessage("Open a folder first");
        return;
      }

      const nodes = parseAsciiTree(text);
      createStructure(nodes, root.uri.fsPath);

      vscode.window.showInformationMessage(
        "Project created from ASCII tree"
      );
    }
  );

  // ===============================
  // COMMAND 2: Create from Template
  // ===============================
  const createFromTemplate = vscode.commands.registerCommand(
    "gpt-folder-tree.createFromTemplate",
    async () => {

      const templates = listTemplates();
      if (templates.length === 0) {
        vscode.window.showErrorMessage("No templates found");
        return;
      }

      const selectedTemplate = await vscode.window.showQuickPick(
        templates,
        { placeHolder: "Select a project template" }
      );

      if (!selectedTemplate) return;

      const projectName = await vscode.window.showInputBox({
        prompt: "Enter project name"
      });

      if (!projectName) return;

      const root = vscode.workspace.workspaceFolders?.[0];
      if (!root) {
        vscode.window.showErrorMessage("Open a folder first");
        return;
      }

      const tree = loadTemplateTree(selectedTemplate);
      const nodes = parseAsciiTree(tree);

      createStructure(nodes, root.uri.fsPath, {
        template: selectedTemplate,
        variables: {
          project_name: projectName
        }
      });

      vscode.window.showInformationMessage(
        `Project created using "${selectedTemplate}" template`
      );
    }
  );

  // ===============================
// COMMAND 3: Hybrid (GPT Tree + Optional Template)
// ===============================
const createHybrid = vscode.commands.registerCommand(
  "gpt-folder-tree.createHybrid",
  async () => {
    // 1️⃣ Get ASCII tree (clipboard first)
    const text =
      (await vscode.env.clipboard.readText()) ||
      (await vscode.window.showInputBox({
        prompt: "Paste ASCII folder tree"
      }));

    if (!text) return;

    const root = vscode.workspace.workspaceFolders?.[0];
    if (!root) {
      vscode.window.showErrorMessage("Open a folder first");
      return;
    }

    // 2️⃣ Ask whether to apply a template
    const templates = ["None", ...listTemplates()];

    const choice = await vscode.window.showQuickPick(templates, {
      placeHolder: "Apply a template?"
    });

    if (!choice) return;

    const nodes = parseAsciiTree(text);

    // 3️⃣ No template → raw GPT tree
    if (choice === "None") {
      createStructure(nodes, root.uri.fsPath);
      vscode.window.showInformationMessage(
        "Project created from GPT tree"
      );
      return;
    }

    // 4️⃣ Template selected → ask for variables
    const projectName = await vscode.window.showInputBox({
      prompt: "Enter project name"
    });

    if (!projectName) return;

    createStructure(nodes, root.uri.fsPath, {
      template: choice,
      variables: {
        project_name: projectName
      }
    });

    vscode.window.showInformationMessage(
      `Project created using GPT tree + "${choice}" template`
    );
  }
);


  // ===============================
  // REGISTER BOTH COMMANDS
  // ===============================
  context.subscriptions.push(
    createFromTree,
    createFromTemplate,
    createFromTree,
    createHybrid
  );
}

export function deactivate() {}
