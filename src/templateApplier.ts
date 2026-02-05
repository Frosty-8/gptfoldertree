export function applyVariables(
  content: string,
  variables: Record<string, string>
): string {
  return content.replace(/{{(\w+)}}/g, (_, key) => {
    return variables[key] ?? "";
  });
}
