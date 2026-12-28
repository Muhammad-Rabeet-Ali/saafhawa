import {vi, describe, test, expect, beforeEach, afterEach } from "vitest";
import { debounce } from "../src/utils/debounce";

describe('debounce',()=>{
    beforeEach(()=>{
        vi.useFakeTimers();
    });
    afterEach(()=>{
        vi.useRealTimers();
    })

    test('test checks that should be called 1 time after delays', ()=>{
        const fn = vi.fn();
        const debouncedFn = debounce(fn, 300);

        debouncedFn('l');
        vi.advanceTimersByTime(1);
        expect(fn).toHaveBeenCalledTimes(0);

        debouncedFn('la');
        vi.advanceTimersByTime(100);
        expect(fn).toHaveBeenCalledTimes(0);


        debouncedFn('lah');
        vi.advanceTimersByTime(299);
        expect(fn).toHaveBeenCalledTimes(0);

        vi.advanceTimersByTime(1);
        expect(fn).toHaveBeenCalledTimes(1);
        expect(fn).toHaveBeenCalledWith('lah')
    })
})