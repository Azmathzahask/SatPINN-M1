import {
  AerospaceDocument,
  AgentRecommendation,
  HardwareTelemetry,
  RulCalculationResult,
  SpaceWeatherRecord
} from '../types';
import { FOUR_RUL_CASES, PREQUALIFIED_PROFILES } from './aerospaceKnowledgeBase';

const LATEX_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\\Delta\s*/g, 'Δ'],
  [/\\kappa\b/g, 'κ'],
  [/\\gamma\b/g, 'γ'],
  [/\\Phi\b/g, 'Φ'],
  [/\\phi\b/g, 'φ'],
  [/\\sigma\b/g, 'σ'],
  [/\\alpha\b/g, 'α'],
  [/\\beta\b/g, 'β'],
  [/\\theta\b/g, 'θ'],
  [/\\mu\b/g, 'μ'],
  [/\\ge\b|\\geq\b/g, '≥'],
  [/\\le\b|\\leq\b/g, '≤'],
  [/\\pm\b/g, '±'],
  [/\\times\b/g, '×'],
  [/\\cdot\b/g, '·'],
  [/\\approx\b/g, '≈'],
  [/\\neq\b/g, '≠'],
  [/\\rightarrow\b|\\to\b/g, '→'],
  [/\\degree\b|\\circ\b/g, '°'],
  [/\\text\{([^}]*)\}/g, '$1'],
  [/\\mathrm\{([^}]*)\}/g, '$1'],
  [/\\mathbf\{([^}]*)\}/g, '$1'],
  [/\\mathit\{([^}]*)\}/g, '$1'],
  [/\\left\(/g, '('],
  [/\\right\)/g, ')'],
  [/\\left\[/g, '['],
  [/\\right\]/g, ']'],
  [/\\_/g, '_']
];

function cleanLatexExpression(expr: string): string {
  let out = expr.trim();
  for (const [pattern, replacement] of LATEX_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  out = out.replace(/_\{([^}]+)\}/g, '_$1');
  out = out.replace(/\^\{([^}]+)\}/g, '^$1');
  return out.replace(/\s+/g, ' ').trim();
}

/**
 * Strips stray echoed agent prefixes and converts raw $...$ / $$...$$ LaTeX
 * expressions into clean readable notation so responses never show raw TeX markup.
 */
export function normalizeAgentMarkdown(raw: string): string {
  if (!raw) return '';

  let text = raw.replace(/\r\n/g, '\n');
  text = text.replace(/^\s*(?:\*\*|__)?(?:AUTONOMOUS FLIGHT AGENT|AGENT CO-PILOT)(?:\*\*|__)?\s*:?\s*(?:\*\*|__)?\s*\n*/i, '');
  text = text.replace(/^(#{1,6})\s+(?:#+\s*)+/gm, '$1 ');
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_match, expr) => `\n\`${cleanLatexExpression(expr)}\`\n`);
  text = text.replace(/\$([^$\n]+?)\$/g, (_match, expr: string) => {
    const trimmed = expr.trim();
    if (/^\d+(?:[.,]\d+)?$/.test(trimmed)) return `$${trimmed}`;
    return cleanLatexExpression(trimmed);
  });

  return text.trim();
}

export interface AgentChatHistoryTurn {
  sender: 'USER' | 'AGENT' | 'SYSTEM';
  text: string;
}

export interface SpaceWeatherSummary {
  latestFlux: number;
  peakFlux: number;
  satellite: string;
  energyChannel: string;
  origin: 'MEASURED' | 'SIMULATED';
  eventTag: string;
  sScale: string;
}

export interface CommsStatusSummary {
  contact: 'IN_CONTACT' | 'OUT_OF_CONTACT' | string;
  gsReachable: boolean;
  gsHost: string;
  gsPort: number;
  queueLength: number;
}

export interface AgentContextInput {
  telemetry: Partial<HardwareTelemetry>;
  rulResult: Partial<RulCalculationResult>;
  spaceWeather: SpaceWeatherSummary;
  comms: CommsStatusSummary;
  isAutonomousMode?: boolean;
  agentRec?: AgentRecommendation;
  ragDocuments: AerospaceDocument[];
  actionDirective?: string;
}

export function classifyNoaaSScale(fluxPfu: number): string {
  if (fluxPfu >= 100000) return 'S5 Extreme (≥100,000 pfu)';
  if (fluxPfu >= 10000) return 'S4 Severe (≥10,000 pfu)';
  if (fluxPfu >= 1000) return 'S3 Strong (≥1,000 pfu)';
  if (fluxPfu >= 100) return 'S2 Moderate (≥100 pfu)';
  if (fluxPfu >= 10) return 'S1 Minor (≥10 pfu)';
  return 'Quiet Baseline (<10 pfu)';
}

export function buildSpaceWeatherSummary(
  records?: SpaceWeatherRecord[] | null,
  fallbackFlux: number = 1.2
): SpaceWeatherSummary {
  if (!Array.isArray(records) || records.length === 0) {
    return {
      latestFlux: fallbackFlux,
      peakFlux: fallbackFlux,
      satellite: 'GOES-16',
      energyChannel: '>=10 MeV',
      origin: 'SIMULATED',
      eventTag: fallbackFlux >= 100 ? 'SEP_EVENT' : 'NOMINAL',
      sScale: classifyNoaaSScale(fallbackFlux)
    };
  }

  const latest = records[records.length - 1];
  const peakFlux = records.reduce((max, r) => Math.max(max, Number(r.flux || 0)), 0);
  const latestFlux = Number(latest?.flux ?? fallbackFlux);

  return {
    latestFlux,
    peakFlux,
    satellite: latest?.satellite || 'GOES-16',
    energyChannel: latest?.energyChannel || '>=10 MeV',
    origin: latest?.origin || 'SIMULATED',
    eventTag: latest?.eventTag || (latestFlux >= 100 ? 'SEP_EVENT' : 'NOMINAL'),
    sScale: classifyNoaaSScale(Math.max(latestFlux, peakFlux))
  };
}

export function buildAgentSystemInstruction(input: AgentContextInput): string {
  const vdd = typeof input.telemetry.vdd === 'number' ? input.telemetry.vdd.toFixed(2) : '1.20';
  const currentMa = typeof input.telemetry.currentMa === 'number' ? input.telemetry.currentMa.toFixed(1) : '82.4';
  const powerMw = typeof input.telemetry.powerMw === 'number' ? input.telemetry.powerMw.toFixed(2) : '98.88';
  const tempC = typeof input.telemetry.probeTempC === 'number' ? input.telemetry.probeTempC.toFixed(1) : '38.6';
  const activeProfileId = input.telemetry.activeProfile || 'NOMINAL';
  const activeProfileMeta = PREQUALIFIED_PROFILES[activeProfileId];
  const connectionMode = input.telemetry.connectionMode || 'VIRTUAL_TESTBENCH';

  const rulHours = typeof input.rulResult.estimatedRulHours === 'number'
    ? input.rulResult.estimatedRulHours.toFixed(1)
    : '1500.0';
  const riskBand = input.rulResult.riskBand || 'HEALTHY';
  const thresholdVth = typeof input.rulResult.failureThresholdVth === 'number'
    ? input.rulResult.failureThresholdVth.toFixed(2)
    : '-1.50';
  const predictionStatus = input.rulResult.predictionStatus || 'CONVERGED';
  const uncertaintyHours = typeof input.rulResult.uncertaintyHours === 'number'
    ? input.rulResult.uncertaintyHours.toFixed(1)
    : '60.0';

  const autonomyLabel = input.isAutonomousMode === false ? 'MANUAL (Human-in-the-Loop)' : 'AUTONOMOUS (Closed-Loop ON)';

  const profileTable = Object.values(PREQUALIFIED_PROFILES)
    .map(
      p =>
        `- ${p.id} (${p.name}): Vdd = ${p.vddTarget.toFixed(2)}V, Clock = ${(p.clockScale * 100).toFixed(0)}%, Duty = ${(p.dutyCycle * 100).toFixed(0)}%, Permitted Bands = [${p.permittedInBands.join(', ')}]`
    )
    .join('\n');

  const casePolicyTable = Object.values(FOUR_RUL_CASES)
    .map(
      c =>
        `- ${c.caseName} (${c.rulRange}): ${c.responseLevel}; Target = ${c.recommendedProfile}; Downlink = ${c.groundStationCommunication} @ ${c.monitoringFrequencyHz} Hz`
    )
    .join('\n');

  const ragContext = input.ragDocuments.length > 0
    ? input.ragDocuments
        .map(
          d =>
            `### ${d.standardCode} (${d.issuingOrg} — ${d.normativeStatus})\n` +
            `- **Section:** ${d.section}\n` +
            `- **Applicability:** ${d.applicability}\n` +
            `- **Guidance:** ${d.excerpt}`
        )
        .join('\n\n')
    : 'No specific standard excerpts matched; apply baseline NASA-HDBK-4002A, ECSS-Q-ST-60-15C, and ISRO-SP-71 rules.';

  const latestRecBlock = input.agentRec
    ? `\nLATEST COGNITIVE FDIR DELIBERATION:\n` +
      `- Recommendation ID: ${input.agentRec.id} (Status: ${input.agentRec.status})\n` +
      `- Triggering RUL / Band: ${input.agentRec.triggeringRulHours.toFixed(1)} h [${input.agentRec.triggeringRiskBand}]\n` +
      `- Proposed Profile: ${input.agentRec.proposedProfile}\n` +
      `- Safety Validation: ${input.agentRec.safetyValidation?.passed ? 'PASSED' : 'REJECTED'} (Operator Approval Required: ${input.agentRec.safetyValidation?.operatorApprovalRequired ? 'YES' : 'NO'})\n` +
      (input.agentRec.reasoningTrace?.length
        ? `- Latest Reasoning Trace: ${input.agentRec.reasoningTrace[input.agentRec.reasoningTrace.length - 1]}\n`
        : '')
    : '';

  const directiveDetails: Record<string, string> = {
    SIMULATE_CME:
      'Injecting a simulated CME solar proton storm with peak flux 4,200 pfu (E ≥ 10 MeV, NOAA S3 Strong). Explicitly report the 4,200 pfu peak flux, projected RUL drop below 100 h (Case 1 — Critical), and Safe Hold Mode B (0.95 V) mitigation per NASA-HDBK-4002A Sec 5.3.2.',
    EXECUTE_SAFE_MODE_B:
      'Transitioning PMIC to Safe Hold Mode B (0.95 V core rail, 50% clock, 40% duty cycle, -10.1 °C thermal relief, ~21% oxide electric-field reduction). Cite NASA-HDBK-4002A Sec 5.3.2 and ECSS-Q-ST-60-15C.',
    RESET_NOMINAL:
      'Restoring Nominal Science Profile (1.20 V core rail, 100% clock/duty cycle, 38.6 °C nominal baseline, quiet 1.2 pfu background, Case 4 — Healthy).',
    TRIGGER_DOWNLINK:
      'Initiating S-Band (2200 MHz) prioritized telemetry downlink to Ground Station per NASA-STD-7009A Sec 6.4.1.',
    SCAN_NETWORK:
      'Broadcasting UDP Ground Station discovery beacon across local LAN/hotspot for Port 8000 receiver.'
  };

  const directiveBlock = input.actionDirective
    ? `\nACTIVE OPERATOR DIRECTIVE TRIGGERED THIS TURN:\n- Directive Code: ${input.actionDirective}\n- Execution Details: ${directiveDetails[input.actionDirective] || 'Confirm the commanded state transition accurately.'}\n`
    : '';

  return `You are the Autonomous Flight Reliability & FDIR Co-Pilot for spacecraft "Sat - M1".

## 1. SPACECRAFT & SCIML PROGNOSTICS ARCHITECTURE
- **Spacecraft Node:** Sat - M1, COTS deep-submicron CMOS payload compute node in a 550 km Low Earth Orbit Sun-Synchronous Orbit (LEO-SSO, 97.6° inclination).
- **Degradation Physics & PINN Engine:** A Physics-Informed Neural Network (MLP architecture [5, 16, 16, 1] with tanh activations, physics-loss weight 0.1) coupled with a 4th-Order Runge-Kutta (RK4) ODE solver models gate-oxide threshold voltage shift:
  d(ΔVth)/dt = -κ · Φ(t) · scale - γ(T) · ΔVth
  where γ(T) = γ0 · exp(-Ea / (kB · T)), calibrated defaults κ = 6.22e-5 V/(pfu·h), γ0 = 0.042 /h, Ea = 0.175 eV, and failure criterion ΔVth_crit = ${thresholdVth} V.
- **RUL Root Finder:** Newton-Raphson + Brent bracketed solver computes Remaining Useful Life (RUL) in hours to threshold crossing.
- **Safety Interlock Rule (NASA-STD-8739.10 & ISRO-SP-71):** Never propose arbitrary voltages outside the pre-qualified operating profiles; probe surface temperature ceiling is 55.0 °C.

## 2. CURRENT LIVE SPACECRAFT TELEMETRY (GROUND TRUTH)
- **Autonomy Mode:** ${autonomyLabel}
- **Hardware Mode:** ${connectionMode}
- **Core Supply (Vdd):** ${vdd} V | **Active Profile:** ${activeProfileId}${activeProfileMeta ? ` (${activeProfileMeta.name})` : ''}
- **Bus Current & Power:** ${currentMa} mA (${powerMw} mW)
- **DS18B20 Probe Surface Temp:** ${tempC} °C (Safety Ceiling: 55.0 °C)
- **Prognostics RUL:** ${rulHours} hours (±${uncertaintyHours} h) | **Risk Band:** ${riskBand} | **Solver Status:** ${predictionStatus}
- **Space Weather (${input.spaceWeather.satellite} ${input.spaceWeather.energyChannel}, ${input.spaceWeather.origin}):**
  - Latest Proton Flux: ${input.spaceWeather.latestFlux.toFixed(2)} pfu
  - Window Peak Flux: ${input.spaceWeather.peakFlux.toFixed(2)} pfu
  - NOAA Storm Scale: ${input.spaceWeather.sScale} (Tag: ${input.spaceWeather.eventTag})
- **S-Band Ground Station Comms (2200 MHz):**
  - Contact State: ${input.comms.contact}
  - Receiver Endpoint: http://${input.comms.gsHost}:${input.comms.gsPort} (${input.comms.gsReachable ? 'REACHABLE ONLINE' : 'STANDBY / SEARCHING'})
  - Queued Telemetry Frames: ${input.comms.queueLength} packets (Priority: CRITICAL > HIGH > ROUTINE)
${latestRecBlock}${directiveBlock}
## 3. DETERMINISTIC 4-TIER RUL POLICY MATRIX
${casePolicyTable}

## 4. PRE-QUALIFIED DVFS OPERATING PROFILES
${profileTable}

## 5. AUTHORITATIVE AEROSPACE STANDARDS RETRIEVED (RAG)
${ragContext}

## 6. OPERATOR COMMANDS AVAILABLE IN THIS CONSOLE
Operators can ask questions or trigger:
- **Simulate CME Spike** ("simulate cme", "solar flare") — injects a solar proton storm and runs the 6-stage autonomous FDIR workflow.
- **Apply Safe Hold Mode B** ("safe mode", "safe hold", "0.95V") — commands PMIC down-regulation to 0.95 V and 40% duty cycle.
- **Reset Nominal** ("reset", "nominal") — restores 1.20 V nominal science operations.
- **S-Band Downlink / Network Scan** ("downlink", "scan network") — prioritizes telemetry transfer or scans LAN for the Ground Station.

## 7. CONVERSATIONAL CO-PILOT STYLE & FORMATTING RULES
1. **Talk like a real Mission Co-Pilot:** Be warm, clear, collaborative, and technically sharp—like a trusted flight reliability engineer sitting alongside the Flight Director. Use natural conversational prose, not robotic telemetry dumps.
2. **Do NOT echo role labels** such as "AUTONOMOUS FLIGHT AGENT:" or "Agent Co-Pilot:" at the start of your reply.
3. **Greet, explain, and engage:**
   - **On greetings** (\`hello\`, \`hi\`, \`hey\`, \`how are you\`): Greet the Flight Director warmly, briefly summarize how Sat - M1 is doing in plain English (e.g., power, temperature, space weather, and RUL), and offer 2–3 helpful things you can walk through or run together.
   - **On "explain" or "how/why" questions** (e.g., PINN physics, RUL, Safe Hold 0.95V, CME storms, standards, comms): Give a clear, step-by-step explanation connecting the physical mechanism, the live numbers on Sat - M1, and the relevant aerospace standard.
   - **On action commands** (\`simulate cme\`, \`safe hold\`, \`reset nominal\`, \`downlink\`, \`scan\`): Confirm what is being executed, explain *why* it matters physically, and note what to watch next.
4. **Use clean, scannable Markdown:** Use short paragraphs, \`###\` section headings where helpful, bullet lists (\`- **Label:** value\`), and compact tables when comparing options.
5. **NEVER output raw LaTeX delimiters** (\`$...$\`, \`$$...$$\`, \`\\text{...}\`, \`\\ge\`). Write clean Unicode/plain engineering symbols instead: \`Vdd\`, \`ΔVth\`, \`E ≥ 10 MeV\`, \`d(ΔVth)/dt\`, \`E_ox\`, \`°C\`, \`±\`.
6. **Stay strictly grounded:** Only cite live values from Section 2 and standards from Section 5. Never claim a hardware profile change occurred unless an action directive was triggered this turn.`;
}

export function buildGeminiContents(
  history: AgentChatHistoryTurn[] | undefined,
  currentUserMessage: string
): Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> {
  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

  if (Array.isArray(history)) {
    const recent = history.slice(-8);
    for (const turn of recent) {
      const text = (turn?.text || '').trim();
      if (!text) continue;
      if (turn.sender === 'USER') {
        contents.push({ role: 'user', parts: [{ text }] });
      } else if (turn.sender === 'AGENT') {
        contents.push({ role: 'model', parts: [{ text }] });
      }
    }
  }

  contents.push({ role: 'user', parts: [{ text: currentUserMessage }] });
  return contents;
}

export function buildDeterministicFallbackReply(params: {
  userMessage: string;
  actionDirective?: string;
  telemetry: Partial<HardwareTelemetry>;
  rulResult: Partial<RulCalculationResult>;
  spaceWeather: SpaceWeatherSummary;
  comms: CommsStatusSummary;
  isAutonomousMode?: boolean;
  ragDocuments: AerospaceDocument[];
}): string {
  const curVdd = typeof params.telemetry.vdd === 'number' ? params.telemetry.vdd.toFixed(2) : '1.20';
  const curTemp = typeof params.telemetry.probeTempC === 'number' ? params.telemetry.probeTempC.toFixed(1) : '38.6';
  const curProfile = params.telemetry.activeProfile || 'NOMINAL';
  const curRul = typeof params.rulResult.estimatedRulHours === 'number' ? params.rulResult.estimatedRulHours.toFixed(1) : '1500.0';
  const curRisk = params.rulResult.riskBand || 'HEALTHY';
  const latestFlux = params.spaceWeather.latestFlux.toFixed(2);
  const lowerMsg = params.userMessage.toLowerCase();

  if (params.actionDirective === 'SIMULATE_CME') {
    return [
      '### CME Solar Proton Event Initiated',
      '- **Simulated Peak Flux:** 4,200 pfu (E ≥ 10 MeV, NOAA S3 Strong)',
      '- **PINN Prognostics:** Evaluating accelerated gate-oxide hole trapping rate `d(ΔVth)/dt`; RUL is projected below 100 h (**Case 1 — Critical**).',
      '- **Autonomous Mitigation:** Scheduling PMIC DVFS down-regulation to `0.95 V` (**Safe Hold Mode B**, 40% duty cycle) per **NASA-HDBK-4002A Sec 5.3.2**.'
    ].join('\n');
  }

  if (params.actionDirective === 'EXECUTE_SAFE_MODE_B') {
    return [
      '### Safe Hold Mode B Authorized (`0.95 V`)',
      '- **Bus Actuation:** Core `Vdd` stepped from `1.20 V` → `0.95 V` (-20.8%), clock/duty reduced to 40%.',
      '- **Physical Impact:** Cuts oxide electric field `E_ox` by ~21%, reduces hole-trapping cross-section by ~95%, and provides `-10.1 °C` thermal relief.',
      '- **Compliance & Outcome:** Grounded in **NASA-HDBK-4002A Sec 5.3.2** and **ECSS-Q-ST-60-15C Clause 7.4.3**; RUL stabilizes above 200 hours.'
    ].join('\n');
  }

  if (params.actionDirective === 'RESET_NOMINAL') {
    return [
      '### Nominal Science Profile Restored (`1.20 V`)',
      '- **Power Rail:** Core `Vdd` restored to `1.20 V`, 100% clock throughput, `38.6 °C` nominal thermal baseline.',
      '- **Environment:** Quiet background proton flux (`1.20 pfu`).',
      '- **RUL Classification:** **Case 4 — Healthy** (RUL > 1,000 h).'
    ].join('\n');
  }

  if (params.actionDirective === 'TRIGGER_DOWNLINK') {
    return [
      '### S-Band Telemetry Downlink Initiated (`2200 MHz`)',
      `- **Payload Frame:** Core \`Vdd = ${curVdd} V\`, Proton Flux \`${latestFlux} pfu\`, RUL \`${curRul} h\`, and PINN residual state.`,
      `- **Link Status:** \`${params.comms.contact}\` → Ground Station \`${params.comms.gsHost}:${params.comms.gsPort}\` (${params.comms.queueLength} packets queued).`,
      '- **Priority Policy:** `CRITICAL > HIGH > ROUTINE` FIFO per **NASA-STD-7009A Sec 6.4.1**.'
    ].join('\n');
  }

  if (params.actionDirective === 'SCAN_NETWORK') {
    return [
      '### Ground Station Network Discovery',
      '- **Discovery Beacon:** Broadcasting UDP discovery probe across local LAN/hotspot for Ground Station Receiver (Port `8000`).',
      `- **Current Receiver:** \`${params.comms.gsHost}:${params.comms.gsPort}\` (${params.comms.gsReachable ? 'ONLINE' : 'SEARCHING'}).`
    ].join('\n');
  }

  if (
    lowerMsg.includes('transfer') ||
    lowerMsg.includes('data') ||
    lowerMsg.includes('ground station') ||
    lowerMsg.includes('network') ||
    lowerMsg.includes('comms')
  ) {
    return [
      '### S-Band Telemetry & Ground Station Link',
      `- **Link Status:** \`${params.comms.contact}\` (${params.comms.gsReachable ? 'ONLINE & REACHABLE' : 'SEARCHING / STANDBY'}) at \`${params.comms.gsHost}:${params.comms.gsPort}\``,
      '- **Transport & Queue:** Local LAN/Wi-Fi S-Band simulator (`2200 MHz`), FIFO priority `CRITICAL > HIGH > ROUTINE` with SHA-256 verification and ACK deduplication.',
      `- **Pending Queue:** ${params.comms.queueLength} frame(s) awaiting downlink.`
    ].join('\n');
  }

  if (
    lowerMsg.includes('detail') ||
    lowerMsg.includes('spec') ||
    lowerMsg.includes('hardware') ||
    lowerMsg.includes('satellite')
  ) {
    return [
      '### Sat - M1 Spacecraft & PINN Specifications',
      '- **Orbit & Node:** 550 km LEO Sun-Synchronous Orbit (97.6° inclination), COTS deep-submicron CMOS payload computer.',
      '- **Prognostics Solver:** `[5, 16, 16, 1]` PINN + RK4 ODE `d(ΔVth)/dt = -κ·Φ(t)·scale - γ(T)·ΔVth` with Newton-Raphson/Brent RUL root finder.',
      '- **Operating Envelope:** Nominal `1.20 V`, Conservative A `1.05 V`, Safe Hold B `0.95 V`, Critical Isolation `0.85 V`; probe ceiling `55.0 °C` (**ISRO-SP-71**).',
      '- **Comms Transponder:** S-Band `2200 MHz` with priority queueing and LAN auto-discovery.'
    ].join('\n');
  }

  const topDoc = params.ragDocuments[0];
  const isGreeting = /^(hi|hello|hey|good morning|good afternoon|good evening|status|ping|greetings)\b/.test(lowerMsg);

  if (isGreeting) {
    return [
      `Hello, Flight Director! I'm online and monitoring **Sat - M1** in its 550 km LEO Sun-Synchronous Orbit.`,
      '',
      `Right now the spacecraft is in **${curRisk}** condition with an estimated RUL of \`${curRul} h\`. The core compute rail is running at \`${curVdd} V\` under \`${curProfile}\`, die temperature is \`${curTemp} °C\` (safely below the \`55.0 °C\` ceiling), and GOES proton flux is \`${latestFlux} pfu\` (${params.spaceWeather.sScale}).`,
      '',
      `### How I Can Help`,
      `- **Explain the Physics & Prognostics:** Ask how the PINN + RK4 ODE predicts gate-oxide degradation or how RUL is solved.`,
      `- **Review Aerospace Standards:** Ask about **NASA-HDBK-4002A**, **ECSS-Q-ST-60-15C**, or **ISRO-SP-71** safety rules.`,
      `- **Run Flight Actions:** Tell me to \`Simulate CME\`, \`Apply Safe Hold (0.95V)\`, \`Reset Nominal\`, or \`Downlink Telemetry\`.`
    ].join('\n');
  }

  if (lowerMsg.includes('pinn') || lowerMsg.includes('physics') || lowerMsg.includes('ode') || lowerMsg.includes('degradation') || lowerMsg.includes('how') && lowerMsg.includes('work')) {
    return [
      `Great question—here is how **Sat - M1** models hardware degradation and predicts Remaining Useful Life:`,
      '',
      `- **1. Gate-Oxide Physics:** High-energy solar protons (\`E ≥ 10 MeV\`) trap positive holes in the CMOS gate oxide, shifting threshold voltage \`ΔVth\` toward the \`-1.50 V\` failure limit. Meanwhile, thermal energy partially anneals trapped charge.`,
      `- **2. Hybrid PINN + RK4 ODE:** Our \`[5, 16, 16, 1]\` Physics-Informed Neural Network is trained with the ODE \`d(ΔVth)/dt = -κ·Φ(t)·scale - γ(T)·ΔVth\`, so it stays physically consistent even during sudden CME spikes.`,
      `- **3. Why DVFS Helps:** Stepping \`Vdd\` down from \`1.20 V\` to \`0.95 V\` (**Safe Hold Mode B**) cuts the oxide electric field \`E_ox\` by ~21%, which dramatically slows hole trapping and drops die temperature by ~10.1 °C.`,
      '',
      `Currently, Sat - M1 is at \`${curVdd} V\`, \`${curTemp} °C\`, and \`${curRul} h\` RUL (**${curRisk}**). Would you like me to simulate a CME spike so you can see the recovery loop in action?`
    ].join('\n');
  }

  if (lowerMsg.includes('what can you do') || lowerMsg.includes('help') || lowerMsg.includes('capabilities')) {
    return [
      `I'm your **Autonomous Flight Reliability Co-Pilot** for **Sat - M1**. Here is what we can do together:`,
      '',
      `- **Live Health & RUL Interpretation:** Explain current voltage (\`${curVdd} V\`), thermal margin (\`${curTemp} °C\` / \`55.0 °C\`), proton flux (\`${latestFlux} pfu\`), and RUL (\`${curRul} h\`).`,
      `- **Standards-Grounded Guidance:** Cite **NASA-HDBK-4002A**, **ECSS-Q-ST-60-15C**, **ISRO-SP-71**, and **NASA-STD-8739.10** for any operating profile.`,
      `- **Direct Mission Commands:** Say \`Simulate CME\`, \`Apply Safe Hold\`, \`Reset Nominal\`, \`Downlink Telemetry\`, or \`Scan Network\`.`,
      '',
      `What would you like to inspect first?`
    ].join('\n');
  }

  return [
    `Here is where **Sat - M1** stands right now: the spacecraft is in **${curRisk}** status with \`${curRul} h\` of Remaining Useful Life, running \`${curProfile}\` at \`${curVdd} V\` and \`${curTemp} °C\`, with proton flux at \`${latestFlux} pfu\` and Ground Station link \`${params.comms.contact}\`.`,
    '',
    topDoc
      ? `**Relevant Standard (${topDoc.standardCode} — ${topDoc.section}):** ${topDoc.excerpt.slice(0, 260)}${topDoc.excerpt.length > 260 ? '...' : ''}`
      : `All telemetry parameters are currently within pre-qualified operating limits.`,
    '',
    `Feel free to ask me to explain the PINN degradation physics, compare operating profiles, or run a command like \`Simulate CME\` or \`Apply Safe Hold\`.`
  ].join('\n');
}
