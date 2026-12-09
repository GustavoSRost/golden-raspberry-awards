import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { makeStore, type RootState } from './store';

interface Options {
  route?: string;
  state?: Partial<RootState>;
}

export function renderWithStore(ui: ReactElement, { route = '/', state }: Options = {}) {
  const store = makeStore(state);
  const result = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </Provider>,
  );
  return { store, ...result };
}

export function stateWith(overrides: {
  dashboard?: Partial<RootState['dashboard']>;
  movies?: Partial<RootState['movies']>;
}): Partial<RootState> {
  const initial = makeStore().getState();
  return {
    dashboard: { ...initial.dashboard, ...overrides.dashboard },
    movies: { ...initial.movies, ...overrides.movies },
  };
}
