import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  fetchProducerIntervals,
  fetchStudiosWithWinCount,
  fetchWinnersByYear,
  fetchYearsWithMultipleWinners,
  type Movie,
  type ProducerIntervals,
  type StudioWinCount,
  type YearWinnerCount,
} from '../api/movies';

export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

interface Resource<T> {
  data: T;
  status: RequestStatus;
  error: string | null;
}

export interface DashboardState {
  multipleWinners: Resource<YearWinnerCount[]>;
  studios: Resource<StudioWinCount[]>;
  producerIntervals: Resource<ProducerIntervals>;
  winnersByYear: Resource<Movie[]> & { searchedYear: number | null };
}

const initialState: DashboardState = {
  multipleWinners: { data: [], status: 'idle', error: null },
  studios: { data: [], status: 'idle', error: null },
  producerIntervals: { data: { min: [], max: [] }, status: 'idle', error: null },
  winnersByYear: { data: [], status: 'idle', error: null, searchedYear: null },
};

const DEFAULT_ERROR = 'Unexpected error';
const TOP_STUDIOS_LIMIT = 3;

type ThunkConfig = { state: { dashboard: DashboardState } };
type LoadOnceKey = 'multipleWinners' | 'studios' | 'producerIntervals';

function shouldLoad(key: LoadOnceKey) {
  return (_: void, { getState }: { getState: () => ThunkConfig['state'] }) => {
    const { status } = getState().dashboard[key];
    return status === 'idle' || status === 'failed';
  };
}

export function getTopStudios(studios: StudioWinCount[]): StudioWinCount[] {
  return [...studios].sort((a, b) => b.winCount - a.winCount).slice(0, TOP_STUDIOS_LIMIT);
}

export const loadMultipleWinners = createAsyncThunk<YearWinnerCount[], void, ThunkConfig>(
  'dashboard/loadMultipleWinners',
  () => fetchYearsWithMultipleWinners(),
  { condition: shouldLoad('multipleWinners') },
);

export const loadStudios = createAsyncThunk<StudioWinCount[], void, ThunkConfig>(
  'dashboard/loadStudios',
  () => fetchStudiosWithWinCount(),
  { condition: shouldLoad('studios') },
);

export const loadProducerIntervals = createAsyncThunk<ProducerIntervals, void, ThunkConfig>(
  'dashboard/loadProducerIntervals',
  () => fetchProducerIntervals(),
  { condition: shouldLoad('producerIntervals') },
);

export const loadWinnersByYear = createAsyncThunk<Movie[], number, ThunkConfig>(
  'dashboard/loadWinnersByYear',
  (year) => fetchWinnersByYear(year),
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadMultipleWinners.pending, (state) => {
        state.multipleWinners.status = 'loading';
        state.multipleWinners.error = null;
      })
      .addCase(loadMultipleWinners.fulfilled, (state, action) => {
        state.multipleWinners.status = 'succeeded';
        state.multipleWinners.data = action.payload;
      })
      .addCase(loadMultipleWinners.rejected, (state, action) => {
        state.multipleWinners.status = 'failed';
        state.multipleWinners.error = action.error.message ?? DEFAULT_ERROR;
      })
      .addCase(loadStudios.pending, (state) => {
        state.studios.status = 'loading';
        state.studios.error = null;
      })
      .addCase(loadStudios.fulfilled, (state, action) => {
        state.studios.status = 'succeeded';
        state.studios.data = action.payload;
      })
      .addCase(loadStudios.rejected, (state, action) => {
        state.studios.status = 'failed';
        state.studios.error = action.error.message ?? DEFAULT_ERROR;
      })
      .addCase(loadProducerIntervals.pending, (state) => {
        state.producerIntervals.status = 'loading';
        state.producerIntervals.error = null;
      })
      .addCase(loadProducerIntervals.fulfilled, (state, action) => {
        state.producerIntervals.status = 'succeeded';
        state.producerIntervals.data = action.payload;
      })
      .addCase(loadProducerIntervals.rejected, (state, action) => {
        state.producerIntervals.status = 'failed';
        state.producerIntervals.error = action.error.message ?? DEFAULT_ERROR;
      })
      .addCase(loadWinnersByYear.pending, (state, action) => {
        state.winnersByYear.status = 'loading';
        state.winnersByYear.error = null;
        state.winnersByYear.searchedYear = action.meta.arg;
      })
      .addCase(loadWinnersByYear.fulfilled, (state, action) => {
        state.winnersByYear.status = 'succeeded';
        state.winnersByYear.data = action.payload;
      })
      .addCase(loadWinnersByYear.rejected, (state, action) => {
        state.winnersByYear.status = 'failed';
        state.winnersByYear.data = [];
        state.winnersByYear.error = action.error.message ?? DEFAULT_ERROR;
      });
  },
});

export default dashboardSlice.reducer;
