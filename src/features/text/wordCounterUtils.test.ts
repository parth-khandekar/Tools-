import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeText, transformTextCase } from './wordCounterUtils.ts';

test('analyzeText counts words, characters, sentences, paragraphs, and reading time', () => {
  const sample = 'ToolSpace helps students convert files.\n\nFast browser utilities work offline too!';
  const stats = analyzeText(sample);
  assert.equal(stats.words, 11);
  assert.equal(stats.sentences, 2);
  assert.equal(stats.paragraphs, 2);
  assert.equal(stats.readingTimeMinutes, 1);
  assert.ok(stats.characters > stats.charactersNoSpaces);
});

test('analyzeText handles empty string cleanly', () => {
  const stats = analyzeText('   ');
  assert.equal(stats.words, 0);
  assert.equal(stats.sentences, 0);
  assert.equal(stats.readingTimeMinutes, 0);
});

test('transformTextCase converts case and collapses whitespace', () => {
  assert.equal(transformTextCase('hello world', 'title'), 'Hello World');
  assert.equal(transformTextCase('  foo   bar  \n\n\n  baz ', 'clean-spaces'), 'foo bar\n\nbaz');
});
