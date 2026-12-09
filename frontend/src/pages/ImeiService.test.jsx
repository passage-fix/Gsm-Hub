// Component test: the IMEI form blocks bad input before any request is sent.
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ImeiRequestForm } from './ImeiService.jsx';

describe('ImeiRequestForm', () => {
  it('shows an error and does not submit a wrong check digit', async () => {
    const onSubmit = vi.fn();
    render(<ImeiRequestForm onSubmit={onSubmit} isPending={false} serverError={null} />);

    await userEvent.type(screen.getByLabelText(/imei/i), '490154203237519');
    await userEvent.click(screen.getByRole('button', { name: /submit imei request/i }));

    expect(await screen.findByText(/check digit is invalid/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits a valid IMEI', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<ImeiRequestForm onSubmit={onSubmit} isPending={false} serverError={null} />);

    await userEvent.type(screen.getByLabelText(/imei/i), '490154203237518');
    await userEvent.click(screen.getByRole('button', { name: /submit imei request/i }));

    expect(onSubmit).toHaveBeenCalledWith({ imei: '490154203237518', device_model: '' });
  });
});
