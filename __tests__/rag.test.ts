import {buildPromptTestShim} from './shim';

test('prompt includes question and sources labels', () => {
  const prompt = buildPromptTestShim('What is the leave policy?', [{id:'doc1', content:'Leave policy details', score:1}]);
  expect(prompt).toMatch(/QUESTION:/);
  expect(prompt).toMatch(/SOURCES:/);
});
