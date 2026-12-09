import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { fetchMovies, type Movie, type MoviesPage, type MoviesQuery } from '../api/movies';
import type { RequestStatus } from './dashboardSlice';

export const PAGE_SIZE = 15;

export interface MoviesState {
  items: Movie[];
  totalPages: number;
  page: number;
  size: number;
  year: number | null;
  winner: boolean | null;
  status: RequestStatus;
  error: string | null;
  requestId?: string;
}

const initialState: MoviesState = {
  items: [],
  totalPages: 0,
  page: 0,
  size: PAGE_SIZE,
  year: null,
  winner: null,
  status: 'idle',
  error: null,
};

export const loadMovies = createAsyncThunk<MoviesPage, void, { state: { movies: MoviesState } }>(
  'movies/loadMovies',
  (_, { getState }) => {
    const { page, size, year, winner } = getState().movies;
    const query: MoviesQuery = { page, size };
    if (year !== null) query.year = year;
    if (winner !== null) query.winner = winner;
    return fetchMovies(query);
  },
);

const moviesSlice = createSlice({
  name: 'movies',
  initialState,
  reducers: {
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    setYearFilter: (state, action: PayloadAction<number | null>) => {
      state.year = action.payload;
      state.page = 0;
    },
    setWinnerFilter: (state, action: PayloadAction<boolean | null>) => {
      state.winner = action.payload;
      state.page = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadMovies.pending, (state, action) => {
        state.status = 'loading';
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(loadMovies.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.requestId) return;
        state.status = 'succeeded';
        state.items = action.payload.content;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(loadMovies.rejected, (state, action) => {
        if (action.meta.requestId !== state.requestId) return;
        state.status = 'failed';
        state.error = action.error.message ?? 'Unexpected error';
        state.items = [];
        state.totalPages = 0;
      });
  },
});

export const { setPage, setYearFilter, setWinnerFilter } = moviesSlice.actions;
export default moviesSlice.reducer;
