export const agentUsage = Object.freeze([
  { id: 'tasking-intake', name: 'Tasking Intake', input: 3162, output: 522, seconds: 18 },
  { id: 'priority-negotiation', name: 'Priority Negotiation', input: 5494, output: 1031, seconds: 44 },
  { id: 'acquisition-planning', name: 'Acquisition Planning', input: 4190, output: 591, seconds: 20 },
  { id: 'downlink-processing', name: 'Downlink & Processing', input: 3301, output: 573, seconds: 17 },
  { id: 'product-delivery', name: 'Product Delivery', input: 3994, output: 676, seconds: 24 },
]);

export function agentCostSection() {
  const agents = agentUsage.map(agent => `<fieldset class="agent-cost-card" data-agent-cost-row="${agent.id}" data-input-tokens="${agent.input}" data-output-tokens="${agent.output}">
    <legend>${agent.name}</legend>
    <p>${agent.input.toLocaleString('en-US')} input · ${agent.output.toLocaleString('en-US')} output tokens · ${agent.seconds} s</p>
    <label>Model or deployment <input type="text" value="GPT-5 mini" autocomplete="off" data-agent-model></label>
    <div class="agent-cost-rates">
      <label>Input · $ / 1M tokens <input type="number" min="0" step="any" inputmode="decimal" data-agent-rate="input" value="0.25" placeholder="Enter price"></label>
      <label>Output · $ / 1M tokens <input type="number" min="0" step="any" inputmode="decimal" data-agent-rate="output" value="2" placeholder="Enter price"></label>
    </div>
    <p class="agent-cost-result">Estimated agent cost: <output data-agent-cost>Enter both prices</output></p>
  </fieldset>`).join('');
  return `<div class="doe-evidence agent-economics">
    <p>Meridian can build on its existing mission applications, CRM, data and operational teams. The proposed agentic layer adds to that estate; reuse does not mean the underlying services are free.</p>
    <h3>Platform costs and cost per request</h3>
    <p><strong>Platform:</strong> budget for the capacity and operation of Foundry, integration gateways, orchestration, storage, networking, monitoring and governance. Existing services may absorb some workloads, but their incremental consumption and any new capacity still need to be priced.</p>
    <p><strong>Per request:</strong> model input and output tokens vary with the model, task, context and retries. The calculator estimates model-token charges for the five agent calls only; it excludes platform charges, tool calls, storage, network, taxes and other usage-based fees.</p>
    <h3>How token costs add up</h3>
    <p>In the example below, one request processed by five agents uses approximately 23,500 tokens in total, or 4,700 per agent on average. To estimate token costs, apply each agent's model prices to its input and output tokens, add the results, then multiply by the number of requests. The model chosen for each agent affects the price per token; token usage also varies from one request to another.</p>
    <h3>Estimate model-token cost</h3>
    <p>The calculator starts with GPT-5 mini Global Standard public prices: $0.25 per million input tokens and $2 per million output tokens. <a href="https://azure.microsoft.com/en-us/pricing/details/azure-openai/">Azure OpenAI pricing</a>, checked 30 November 2026. This is a pricing scenario, not the confirmed model or bill for the recorded run. Rates are in US dollars; regional, data-zone, contract and currency prices may differ.</p>
    <p>Change the model label and enter its applicable input and output prices for each agent. Changing the label does not update prices automatically. Leave an unknown price blank; zero is a valid price. The calculation uses uncached input rates and holds the recorded token volumes constant.</p>
    <div data-agent-calculator>
      <div class="agent-cost-grid">${agents}</div>
      <p class="agent-cost-total" aria-live="polite">Five-agent token cost: <output data-agent-cost-total>Enter all prices to calculate the total</output></p>
    </div>
    <p>For each agent: (input tokens × input price + output tokens × output price) ÷ 1,000,000. Different models may change token usage as well as price; this comparison holds the measured usage constant.</p>
    <p>Use Foundry to compare available models continuously on the same mission cases. Select the least expensive model that meets the agent's reasoning, quality, latency, safety and deployment requirements; re-evaluate before changing a model in production.</p>
  </div>`;
}

function formatCost(value) {
  if (value > 0 && value < 0.000001) return '< $0.000001';
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}`;
}

export function updateAgentCosts(event) {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || !input.matches('[data-agent-rate]')) return;
  const calculator = input.closest('[data-agent-calculator]');
  let total = 0;
  let incomplete = false;
  let invalid = false;
  for (const row of calculator.querySelectorAll('[data-agent-cost-row]')) {
    const rates = [...row.querySelectorAll('[data-agent-rate]')];
    const result = row.querySelector('[data-agent-cost]');
    if (rates.some(rate => rate.validity.badInput || (rate.value !== '' && (!rate.validity.valid || !Number.isFinite(rate.valueAsNumber))))) {
      result.textContent = 'Enter non-negative prices';
      invalid = true;
    } else if (rates.some(rate => rate.value === '')) {
      result.textContent = 'Enter both prices';
      incomplete = true;
    } else {
      const cost = (Number(row.dataset.inputTokens) * rates[0].valueAsNumber + Number(row.dataset.outputTokens) * rates[1].valueAsNumber) / 1_000_000;
      if (!Number.isFinite(cost)) {
        result.textContent = 'Prices are too large to calculate';
        invalid = true;
      } else {
        total += cost;
        result.textContent = formatCost(cost);
      }
    }
  }
  calculator.querySelector('[data-agent-cost-total]').textContent = invalid ? 'Correct the highlighted prices' : incomplete ? 'Enter all prices to calculate the total' : Number.isFinite(total) ? formatCost(total) : 'Prices are too large to calculate';
}

export function rememberAgentCostInput(event, state) {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || !input.matches('[data-agent-rate], [data-agent-model]')) return;
  const agent = input.closest('[data-agent-cost-row]').dataset.agentCostRow;
  const field = input.dataset.agentRate || 'model';
  state[agent] ??= {};
  state[agent][field] = input.value;
}

export function restoreAgentCosts(root, state) {
  for (const row of root.querySelectorAll('[data-agent-cost-row]')) {
    const saved = state[row.dataset.agentCostRow];
    if (!saved) continue;
    for (const input of row.querySelectorAll('[data-agent-rate], [data-agent-model]')) {
      const field = input.dataset.agentRate || 'model';
      if (Object.hasOwn(saved, field)) input.value = saved[field];
    }
  }
  const rate = root.querySelector('[data-agent-rate]');
  if (rate) updateAgentCosts({ target: rate });
}
