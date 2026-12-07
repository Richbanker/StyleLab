import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ComponentEditor } from './ComponentEditor';
import type { FigmaComponent } from '../types/figma';

const component: FigmaComponent = {
  id: '1:2',
  name: 'Card',
  styles: { color: 'red', padding: '4px' },
};

describe('ComponentEditor', () => {
  it('updates one style without losing other properties', () => {
    const onStyleChange = jest.fn();
    render(<ComponentEditor component={component} onStyleChange={onStyleChange} />);

    fireEvent.change(screen.getByLabelText('color'), { target: { value: 'blue' } });

    expect(onStyleChange).toHaveBeenCalledWith('1:2', { color: 'blue', padding: '4px' });
    expect(screen.getByLabelText('padding')).toHaveValue('4px');
    expect(component.styles.color).toBe('red');
  });

  it('replaces local styles when a different component is imported', () => {
    const onStyleChange = jest.fn();
    const { rerender } = render(<ComponentEditor component={component} onStyleChange={onStyleChange} />);

    rerender(<ComponentEditor component={{ id: '2:3', name: 'Badge', styles: { color: 'green' } }} onStyleChange={onStyleChange} />);

    expect(screen.getByLabelText('color')).toHaveValue('green');
    expect(screen.queryByLabelText('padding')).toBeNull();
    expect(onStyleChange).not.toHaveBeenCalled();
  });

  it('shows a named preview only when a URL is supplied', () => {
    const onStyleChange = jest.fn();
    const { rerender } = render(<ComponentEditor component={component} onStyleChange={onStyleChange} />);
    expect(screen.queryByRole('img')).toBeNull();

    rerender(<ComponentEditor component={component} onStyleChange={onStyleChange} previewUrl="https://example.test/card.png" />);
    expect(screen.getByRole('img', { name: 'Card' })).toHaveAttribute('src', 'https://example.test/card.png');
  });
});
