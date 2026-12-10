export interface ConfiguredModel {
  readonly role: string
  readonly model: string | null
  readonly reasoning: string | null
}

export function isAstraModel(model: string | undefined): boolean {
  return model !== undefined && /^(?:openai\/)?gpt-\d+(?:\.\d+)?-astra(?:-[a-z0-9]+)*(?::(?:off|minimal|low|medium|high|xhigh|max|auto))?$/iu.test(model)
}

export function configuredModel(role: string, model: string | undefined, reasoning: string | undefined): ConfiguredModel {
  // Model settings can contain arbitrary operator text. Do not echo secrets or paths.
  const safeModel = model !== undefined && /^(?:openai\/)?gpt-\d+(?:\.\d+)?-[a-z0-9-]+$/iu.test(model) ? model : null
  const safeReasoning = reasoning !== undefined && /^(?:off|none|minimal|low|medium|high|xhigh|max|auto)$/u.test(reasoning) ? reasoning : null
  return { role, model: safeModel, reasoning: safeReasoning }
}
