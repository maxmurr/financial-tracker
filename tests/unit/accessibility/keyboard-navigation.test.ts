// T024: Unit test for keyboard navigation hook

import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useKeyboardNav } from '@/src/lib/hooks/useKeyboardNav';

describe('Keyboard Navigation Hook', () => {
  it('should call onEnter when Enter key is pressed', () => {
    const onEnter = vi.fn();
    const { result } = renderHook(() => useKeyboardNav({ onEnter }));

    const event = new KeyboardEvent('keydown', { key: 'Enter' });
    Object.defineProperty(event, 'preventDefault', { value: vi.fn() });

    result.current(event as unknown as React.KeyboardEvent);

    expect(onEnter).toHaveBeenCalled();
  });

  it('should call onArrowUp when Arrow Up is pressed', () => {
    const onArrowUp = vi.fn();
    const { result } = renderHook(() => useKeyboardNav({ onArrowUp }));

    const event = new KeyboardEvent('keydown', { key: 'ArrowUp' });
    Object.defineProperty(event, 'preventDefault', { value: vi.fn() });

    result.current(event as unknown as React.KeyboardEvent);

    expect(onArrowUp).toHaveBeenCalled();
  });
});
