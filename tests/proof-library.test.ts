import { expect, test } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { getAllItems } from '../src/lib/registry';
import { readingLink, groupOf, reviewsOf } from '../src/lib/proofLibrary';

test('each theorem and lemma has a readable target and a source', () => {
  for (const i of getAllItems().filter(i=>['theorem','lemma'].includes(i.type))) {
    const link = readingLink(i);
    expect(link,i.id).toBeTruthy();
    expect(existsSync(i.proofPath!),i.id).toBe(true);
    if(i.proofPath?.endsWith('.mdx')){
      expect(readFileSync(i.proofPath,'utf8')).toContain('id="'+i.id+'"');
    } else {
      expect(link).toContain('/provas/'+i.id.toLowerCase()+'/');
    }
  }
});
test('reviews stay separate from status and are not duplicated',()=>{
  const records=getAllItems();
  const formal=records.find(i=>i.id==='THM-0001')!;
  expect(groupOf(formal)).toBe('Clássicos');
  const rotation=records.find(i=>i.id==='THM-0030')!;
  expect(groupOf(rotation)).toBe('Contribuições do laboratório');
  const refs=reviewsOf(rotation).map(r=>r.href);
  expect(new Set(refs).size).toBe(refs.length);
  expect(refs.some(r=>r.includes('REV-0021'))).toBe(true);
  expect(readingLink(records.find(i=>i.id==='CON-0001')!)).toBeNull();
});
