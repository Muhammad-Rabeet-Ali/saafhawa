import { test, expect } from "vitest";
import { toArray } from '../src/utils/normalize';

test('returns an empty array for undefined',()=>{
    expect(toArray(undefined)).toEqual([])
})
test('returns an empty array for null',()=>{
    expect(toArray(null)).toEqual([])
})
test('returns an empty array unchanged',()=>{
    expect(toArray([])).toEqual([])
})
test('returns a non-empty array as before',()=>{
    expect(toArray([1,2,3])).toEqual([1,2,3])
})
test('changes a single object to array',()=>{
    expect(toArray({id:1})).toEqual([{id:1}])
})