import test from 'node:test';
import assert from 'node:assert/strict';
import { validateTool } from './spec-lib.mjs';

const base = {
  slug: 'a-tool', name: 'A Tool', category: 'text',
  title: 'A Tool - Does Something Useful Online',
  description: 'A free online tool that does something useful, right in your browser, with no sign up needed.',
  status: 'draft', faq: [], related: [], platforms: ['web'],
};
const vec = { tool: 'a-tool', cases: [{ name: 'x', input: {}, expected: {} }] };

test('valid draft passes', () => assert.deepEqual(validateTool(base, 'a-tool.json', vec, ['a-tool']), []));
test('filename must match slug', () => assert.ok(validateTool(base, 'b.json', vec, ['a-tool']).length));
test('published needs faq and vectors', () => assert.ok(validateTool({ ...base, status: 'published' }, 'a-tool.json', vec, ['a-tool']).length >= 2));
test('related must exist', () => assert.ok(validateTool({ ...base, related: ['nope'] }, 'a-tool.json', vec, ['a-tool']).length));
test('missing vectors fails', () => assert.ok(validateTool(base, 'a-tool.json', null, ['a-tool']).length));
test('bad category fails', () => assert.ok(validateTool({ ...base, category: 'zzz' }, 'a-tool.json', vec, ['a-tool']).length));
