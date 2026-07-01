import { describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PasswordInput from './PasswordInput';

describe('PasswordInput', () => {
  test('renders as a password field by default', () => {
    render(<PasswordInput value="secret" onChange={() => {}} />);
    expect(screen.getByPlaceholderText('Password')).toHaveAttribute('type', 'password');
  });

  test('toggling visibility switches the input to plain text and updates the accessible label', async () => {
    const user = userEvent.setup();
    render(<PasswordInput value="secret" onChange={() => {}} />);

    const toggle = screen.getByRole('button', { name: /show password/i });
    await user.click(toggle);

    expect(screen.getByPlaceholderText('Password')).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: /hide password/i })).toBeInTheDocument();
  });

  test('forwards typed input to onChange', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<PasswordInput value="" onChange={handleChange} />);

    await user.type(screen.getByPlaceholderText('Password'), 'a');
    expect(handleChange).toHaveBeenCalled();
  });
});
