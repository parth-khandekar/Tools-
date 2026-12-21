import test from 'node:test';
import assert from 'node:assert/strict';
import { formatJson, minifyJson } from './jsonFormatterUtils.ts';

test('formatJson pretty-prints and optionally sorts keys', () => {
  const res = formatJson('{"b":1,"a":{"d":4,"c":3}}', 2, true);
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(
      res.output,
      '{\n  "a": {\n    "c": 3,\n    "d": 4\n  },\n  "b": 1\n}',
    );
    assert.equal(res.keyCount, 4);
  }
});

test('minifyJson compacts whitespace', () => {
  const res = minifyJson('{\n  "name": "ToolSpace",\n  "count": 12\n}');
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.output, '{"name":"ToolSpace","count":12}');
  }
});

test('formatJson reports syntax errors without throwing', () => {
  const res = formatJson('{"bad": }');
  assert.equal(res.ok, false);
});
