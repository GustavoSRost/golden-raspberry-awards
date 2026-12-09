import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Button from './Button';
import Select from './Select';
import TextInput from './TextInput';

describe('Button', () => {
  it('renders its content and calls onClick', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Search</Button>);

    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick when disabled', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick} disabled>Search</Button>);

    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('TextInput', () => {
  it('shows the placeholder and reports typed values', async () => {
    const onChange = vi.fn();
    render(<TextInput placeholder="Filter by year" value="" onChange={onChange} />);

    await userEvent.type(screen.getByPlaceholderText('Filter by year'), '1');

    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe('Select', () => {
  it('renders the options and reports the selected value', async () => {
    const onChange = vi.fn();
    render(
      <Select aria-label="Winner" value="" onChange={onChange}>
        <option value="">Yes/No</option>
        <option value="true">Yes</option>
      </Select>,
    );

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Winner' }), 'Yes');

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.getAllByRole('option')).toHaveLength(2);
  });
});
