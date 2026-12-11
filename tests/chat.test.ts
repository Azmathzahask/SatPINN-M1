import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAgentSystemInstruction,
  buildDeterministicFallbackReply,
  buildGeminiContents,
  buildSpaceWeatherSummary,
  normalizeAgentMarkdown
} from '../src/services/agentContext';
import { AUTHORITATIVE_DOCUMENTS } from '../src/services/aerospaceKnowledgeBase';

describe('Chat Endpoint and Autonomous Agent Logic', () => {
  it('1. Returns successful response for "hello" inquiry', async () => {
    const res = await fetch('http://localhost:3000/api/agent/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'hello' })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'SUCCESS');
    assert.ok(data.reply);
    assert.ok(data.reply.length > 0);
  });

  it('2. Gracefully falls back and sanitizes error without leaking invalid key', async () => {
    const rawKey = 'AIzaSySecretKeySample9876543210';
    const res = await fetch('http://localhost:3000/api/agent/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'hello', apiKey: rawKey, model: 'gemini-2.0-flash' })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'SUCCESS');
    assert.ok(data.reply);
    assert.equal(data.llmSuccess, false);
    assert.ok(data.llmError);
    assert.ok(!data.llmError.includes(rawKey), 'Must never leak raw API key in error');
    assert.ok(data.reply.length > 0);
  });

  it('3. Responds immediately to action commands like simulate cme', async () => {
    const res = await fetch('http://localhost:3000/api/agent/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'simulate cme flare' })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'SUCCESS');
    assert.equal(data.actionDirective, 'SIMULATE_CME');
    assert.ok(data.reply.includes('4,200 pfu'));
  });
});

describe('Agent Markdown Normalization & Context Builder', () => {
  it('strips echoed agent role prefixes and converts inline LaTeX to readable notation', () => {
    const raw = `**AUTONOMOUS FLIGHT AGENT:**\n\n### ### SUBSYSTEM TELEMETRY VITALS\n* **Core Voltage ($V_{dd}$):** 1.2 V\n* **Proton Flux ($E \\ge 10\\text{ MeV}$):** 0.21 pfu`;
    const cleaned = normalizeAgentMarkdown(raw);
    assert.ok(!cleaned.startsWith('**AUTONOMOUS FLIGHT AGENT:**'));
    assert.ok(cleaned.includes('### SUBSYSTEM TELEMETRY VITALS'));
    assert.ok(!cleaned.includes('### ###'));
    assert.ok(cleaned.includes('Core Voltage (V_dd):'));
    assert.ok(cleaned.includes('Proton Flux (E ≥ 10 MeV):'));
    assert.ok(!cleaned.includes('$'));
    assert.ok(!cleaned.includes('\\text'));
  });

  it('builds structured system instruction with live telemetry, space weather, and RAG standards', () => {
    const weather = buildSpaceWeatherSummary(null, 4200);
    const instruction = buildAgentSystemInstruction({
      telemetry: { vdd: 0.95, currentMa: 59.3, powerMw: 56.34, probeTempC: 28.5, activeProfile: 'SAFE_LOW_POWER_B' },
      rulResult: { estimatedRulHours: 215.4, riskBand: 'HIGH_RISK', failureThresholdVth: -1.5 },
      spaceWeather: weather,
      comms: { contact: 'IN_CONTACT', gsReachable: true, gsHost: '127.0.0.1', gsPort: 8000, queueLength: 2 },
      isAutonomousMode: true,
      ragDocuments: AUTHORITATIVE_DOCUMENTS.slice(0, 2)
    });

    assert.ok(instruction.includes('0.95 V'));
    assert.ok(instruction.includes('SAFE_LOW_POWER_B'));
    assert.ok(instruction.includes('4200.00 pfu'));
    assert.ok(instruction.includes('NASA-HDBK-4002A'));
    assert.ok(instruction.includes('NEVER output raw LaTeX delimiters'));
  });

  it('builds multi-turn Gemini contents preserving user/model alternation', () => {
    const contents = buildGeminiContents(
      [
        { sender: 'AGENT', text: 'Initialized.' },
        { sender: 'USER', text: 'Check voltage' },
        { sender: 'AGENT', text: 'Core Vdd is 1.20 V.' }
      ],
      'What is the thermal ceiling?'
    );

    assert.equal(contents.length, 4);
    assert.equal(contents[0].role, 'model');
    assert.equal(contents[1].role, 'user');
    assert.equal(contents[2].role, 'model');
    assert.equal(contents[3].role, 'user');
    assert.equal(contents[3].parts[0].text, 'What is the thermal ceiling?');
  });

  it('produces clean Markdown offline fallback replies without raw LaTeX', () => {
    const weather = buildSpaceWeatherSummary(null, 1.2);
    const cmeReply = buildDeterministicFallbackReply({
      userMessage: 'simulate cme',
      actionDirective: 'SIMULATE_CME',
      telemetry: { vdd: 1.2, probeTempC: 38.6, activeProfile: 'NOMINAL' },
      rulResult: { estimatedRulHours: 1500, riskBand: 'HEALTHY' },
      spaceWeather: weather,
      comms: { contact: 'IN_CONTACT', gsReachable: true, gsHost: '127.0.0.1', gsPort: 8000, queueLength: 0 },
      ragDocuments: AUTHORITATIVE_DOCUMENTS.slice(0, 1)
    });

    assert.ok(cmeReply.includes('4,200 pfu'));
    assert.ok(cmeReply.startsWith('### '));
    assert.ok(!cmeReply.includes('$'));

    const helloReply = buildDeterministicFallbackReply({
      userMessage: 'hello',
      telemetry: { vdd: 1.2, probeTempC: 38.6, activeProfile: 'NOMINAL' },
      rulResult: { estimatedRulHours: 1500, riskBand: 'HEALTHY' },
      spaceWeather: weather,
      comms: { contact: 'IN_CONTACT', gsReachable: true, gsHost: '127.0.0.1', gsPort: 8000, queueLength: 0 },
      ragDocuments: AUTHORITATIVE_DOCUMENTS.slice(0, 1)
    });

    assert.ok(helloReply.includes('Hello, Flight Director!'));
    assert.ok(!helloReply.includes('$'));
  });
});
