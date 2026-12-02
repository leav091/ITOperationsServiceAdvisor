import type { AdditionalInfo, AdditionalContract, AdditionalProduct, ClauseSource } from './types';

export function normalizeAdditionalInfo(raw: unknown): AdditionalInfo[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    if (looksLikeContracts(raw)) return contractInfo(raw);
    return productInfo(raw, inferProductTitle(raw));
  }
  if (typeof raw !== 'object') return [];

  const record = raw as Record<string, unknown>;
  const wrappedSources = record.clause_sources ?? record.sources;
  if (wrappedSources) {
    return sourceInfo(wrappedSources);
  }

  const wrappedProducts = record.plan_items ?? record.candidate_products ?? record.candidates_products;
  if (wrappedProducts) {
    return productInfo(wrappedProducts, record.plan_items ? '方案服务' : '候选服务');
  }

  const wrappedContracts = record.contracts ?? record.contract_items;
  if (wrappedContracts) {
    return contractInfo(wrappedContracts);
  }

  if (looksLikeContract(record)) {
    return contractInfo([record]);
  }

  return sourceInfo(record);
}

function sourceInfo(raw: unknown): AdditionalInfo[] {
  const sources = normalizeSources(raw);
  return sources.length ? [{ type: 'clause_sources', sources }] : [];
}

function productInfo(raw: unknown, title: string): AdditionalInfo[] {
  const products = normalizeProducts(raw);
  return products.length ? [{ type: 'products', title, products }] : [];
}

function contractInfo(raw: unknown): AdditionalInfo[] {
  const contracts = normalizeContracts(raw);
  return contracts.length ? [{ type: 'contracts', title: '服务合同', contracts }] : [];
}

function normalizeSources(raw: unknown): ClauseSource[] {
  const entries: Array<[string | undefined, unknown]> = Array.isArray(raw)
    ? raw.map((item) => [undefined, item])
    : Object.entries(raw as Record<string, unknown>);
  return entries
    .filter((entry): entry is [string | undefined, Record<string, unknown>] =>
      Boolean(entry[1]) && typeof entry[1] === 'object',
    )
    .map(([sourceId, item]) => ({
      ...item,
      source_id: String(item.source_id ?? sourceId ?? ''),
    }))
    .filter((item) => item.source_id);
}

function normalizeProducts(raw: unknown): AdditionalProduct[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is AdditionalProduct => Boolean(item) && typeof item === 'object');
}

function normalizeContracts(raw: unknown): AdditionalContract[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is AdditionalContract =>
    Boolean(item) && typeof item === 'object' && looksLikeContract(item as Record<string, unknown>),
  );
}

function looksLikeContracts(items: unknown[]): boolean {
  return items.some((item) =>
    Boolean(item) && typeof item === 'object' && looksLikeContract(item as Record<string, unknown>),
  );
}

function looksLikeContract(record: Record<string, unknown>): boolean {
  return Boolean(record.contract_number || record.effective_at || record.sla_snapshot || record.service_snapshot);
}

function inferProductTitle(items: unknown[]): string {
  const first = items.find((item) => Boolean(item) && typeof item === 'object') as
    | Record<string, unknown>
    | undefined;
  return first?.product_id ? '方案服务' : '候选服务';
}

export function attachInfoToLastAssistantMessage<T extends { role: string; additionalInfo?: AdditionalInfo[] }>(
  messages: T[],
  info: AdditionalInfo[],
): T[] {
  if (info.length === 0) return messages;
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    if (messages[index].role === 'assistant') {
      const next = [...messages];
      next[index] = {
        ...messages[index],
        additionalInfo: [...(messages[index].additionalInfo ?? []), ...info],
      };
      return next;
    }
  }
  return messages;
}
