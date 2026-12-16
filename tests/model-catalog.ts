import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-agent-default-model'
import { ModelController } from '@deepseek-ai/dsh-api-settings-controller'

/** Build the real Host model catalog used by browser selectors. */
export async function buildModelCatalog(ctx: Context, selection: { provider: string; model: string }) {
  if (ctx.get('agentDefaultModel') === undefined) {
    ctx.provide('agentDefaultModel', {
      currentSelection: () => selection,
      saveSelection: () => Promise.resolve(),
    } as never)
  }
  if (ctx.get('modelController') === undefined) await ctx.plugin(ModelController)
  return ctx.modelController.catalog()
}
